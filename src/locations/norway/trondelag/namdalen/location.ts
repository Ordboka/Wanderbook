import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Namdalen',
  kind: 'area',
  tagline: 'A river full of salmon runs down to a small town full of guitars.',
  coords: [64.47, 11.7],
  secrets: {
    pool: {
      name: 'Swimming inside a mountain',
      icon: '🏊',
      difficulty: 'easy',
      clue: 'Somebody with a towel is walking straight towards a mountain. They seem to know what they are doing.',
      fact: 'The swimming pool in Namsos is inside a mountain. They blasted out a hall big enough for a 50-metre pool, one of only a handful that long in Norway, and it opened in 1988. The weather has not been a problem since.',
      more: `Norway has a lot of rock and a lot of people who are good at making holes in it, so there are roads, power stations and even a sports arena inside mountains. A pool makes good sense too. Rock keeps the warmth in, and nobody has to shovel snow off the roof.

It is called Oasen, “the oasis”. The schools and kindergartens of the town learn to swim there. Children in Namsos may well be surprised to hear that other people’s pools have windows.`,
      source: 'https://en.wikipedia.org/wiki/Oasen_(swimming_pool)',
    },
    matches: {
      name: 'Two boys and a box of matches',
      icon: '🔥',
      difficulty: 'medium',
      clue: 'There is not one really old house in this town. Two boys behind a shed could tell you why, but they would rather not.',
      fact: 'In 1872 two boys in Namsos were playing with matches. Most of the town burned down. It was built again, and in 1897 it burned down again. In April 1940 it was bombed from the air. People built it up a third time.',
      more: `Norwegian towns were made of wood, warmed by fire and lit by lamps, so many of them have a story like this. Few have it three times.

The bombs fell on 20 April 1940. British and French soldiers had landed here to stop the German army, which had attacked Norway eleven days before. The town centre was gone in an afternoon.

That is why Namsos looks the way it does: straight, wide streets, and tidy houses from the years after the war. The church is from 1960. It is built of brick.`,
      source: 'https://en.wikipedia.org/wiki/Namsos_Municipality',
    },
    blank: {
      name: 'The salmon that stayed at home',
      icon: '🐠',
      difficulty: 'hidden',
      clue: 'Up above the waterfall something very small is glittering. It has never heard of the sea.',
      fact: 'When the ice age ended, some salmon were cut off above the waterfalls of the Namsen. They have lived there for about 9,500 years without going to sea. No other salmon in Europe is known to spend its whole life in a river. They have stayed small.',
      more: `Ordinary salmon swim to the ocean, eat, and come home enormous. The “småblank” has only what the river brings, so it makes do. A grown one is 15 to 20 centimetres long, about the length of a pencil.

After all that time it is as different from the big salmon in the same river as a European salmon is from an American one. That makes it one of a kind, and rather easy to lose. The big ones can now climb past the falls by a ladder, and when the two meet and have young, there is a little less småblank in the world.

So people here, who love a big fish more than most, are also busy looking after a very small one.`,
      source: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4063457/',
    },
  },
  sights: {
    namsen: {
      name: 'The Namsen, a river for big fish',
      icon: '🎣',
      fact: 'They call it the queen of rivers. Every year somebody lands a wild salmon of more than 20 kilos here. The local way is to sit in a narrow boat while a rower lets it slide slowly from bank to bank, with two or three rods out behind.',
      more: `It is called harling. The one with the rod gets the photograph, but everybody knows that the rower found the fish. A good one knows each stone on the bottom by its first name.

British gentlemen came for the salmon in the 1800s and rented whole stretches of river. The farmers thought they were mad, and rowed them anyway.

The river is 228 kilometres long. It comes from the mountains by the Swedish border and is wide, brown and calm by the time it gets here. “Os” means the mouth of a river, so the name of the town is simply where it is.`,
      source: 'https://en.wikipedia.org/wiki/Namsen',
    },
    rock: {
      name: 'Namsos, a rock town',
      icon: '🎸',
      fact: 'In 1969 four young men in this small town started a band called Prudence. Rock had an accordion and a mandolin in it now. A journalist named it “trønderrock” in 1972. Then they began to sing in their own dialect, and half of Norway sang along.',
      more: `Two of them, Åge Aleksandersen and Terje Tysland, became stars on their own after the band broke up in the mid-1970s. There are Norwegians who know every word of their songs without being quite sure what all of them mean. The dialect is strong.

Why here? Nobody knows. Long winters and empty barns have been suggested. Other bands followed, enough to fill a museum. The white building by the harbour is called Rock City, and the hotel next door has taken the name too.

For a town of fewer than 10,000 people it is a remarkable amount of noise.`,
      source: 'https://snl.no/Prudence',
    },
    ladder: {
      name: 'Fiskumfoss and its fish ladder',
      icon: '🪜',
      fact: 'A waterfall of 34 metres used to be the end of the road for salmon. Since 1975 they can take the stairs. The ladder is the longest in Norway: 291 metres and 77 small gates, most of it in a tunnel inside the rock.',
      more: `A salmon can jump high, but not as high as a ten-storey building. A ladder cuts the climb into many small steps with a pool on each, where the fish can get its breath back. That is, if it had any.

Next to the falls is a room with a window into the water. In summer you can stand there, dry, and look a passing salmon in the eye. It will be the one in a hurry.

The falls also make electricity. In real life they are some 60 kilometres further up the valley. We have moved them down a bit, or this would have been a very long map.`,
      source: 'https://lokalhistoriewiki.no/wiki/Nedre_Fiskumfoss_kraftverk',
    },
    sawmill: {
      name: 'Spillum steam sawmill',
      icon: '🪚',
      fact: 'Logs came floating down the river, and from 1884 a steam engine at Spillum sawed them into planks, panels and whole houses in pieces, ready to be sent north by boat. The last working day was in 1986. Now it is a museum, and the saws still turn.',
      more: `Before steam, a sawmill had to stand by a waterfall. With an engine it could stand by the harbour instead, which was where the ships were. And the fuel was free: it burned its own sawdust.

Much of northern Norway has no forest worth the name, so many a fisherman’s house up there began as a pile of numbered boards from here.

It is the only steam sawmill of its size that is left in the country. Craftsmen come when an old house needs a kind of moulding that nobody has made for a hundred years.`,
      source: 'https://en.wikipedia.org/wiki/Norwegian_Sawmill_Museum',
    },
  },
})
