import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Voss',
  kind: 'area',
  tagline: 'A friendly town by a lake. People keep falling out of the sky.',
  coords: [60.63, 6.42],
  secrets: {
    smalahove: {
      name: 'Start with the ear',
      icon: '🐑',
      difficulty: 'easy',
      clue: 'Dinner is served in a garden by the lake. The dinner is looking back.',
      fact: 'Smalahove is a sheep’s head, salted, smoked and steamed for hours, with potatoes and mashed swede. Voss is famous for it. You get half a head each. Start with the ear and the eye while they are warm: that is where the fat is.',
      more: `It used to be food for people who could not afford to throw anything away. The good meat was sold, and the head stayed at home. Now it is the other way round: guests travel far and pay well for it, most of all in the weeks before Christmas.

The last Sunday before Christmas was called “skull Sunday”. By then all the heads had to be eaten.

Nobody will make you eat the eye. They will just watch, very politely, to see what you do.`,
      source: 'https://en.wikipedia.org/wiki/Smalahove',
    },
    water: {
      name: 'Made in somewhere else',
      icon: '💧',
      difficulty: 'medium',
      clue: 'Somebody by the river is filling a very elegant bottle. There is something odd about the label.',
      fact: 'VOSS is a bottled water in a glass cylinder, sold in smart hotels all over the world. It has nothing to do with this town but the name. It comes from Iveland in the far south of Norway, more than 400 kilometres away.',
      more: `The name does have its points. It is short, it looks good on a bottle, and nobody in New York can get it wrong.

The people of Voss live between waterfalls, rivers and a lake, and get their own water from the tap. It has no label at all.`,
      source: 'https://en.wikipedia.org/wiki/Voss_(water)',
    },
    rockne: {
      name: 'The coach from Voss',
      icon: '🏈',
      difficulty: 'medium',
      clue: 'In a country where football is round, a statue in the town would like you to catch something that is not.',
      fact: 'Knut Rokne was born here in 1888, the son of a smith and wagon maker. He was five when the family moved to Chicago. As Knute Rockne he became the most successful coach in American college football: 105 wins, 12 defeats, 5 draws.',
      more: `His team was Notre Dame, a university in Indiana. In 1913, as a player, he and a friend had made the long forward pass popular. Until then most of the game was about running into each other.

His pep talks were as famous as his results. One of them, “Win one for the Gipper”, was later borrowed by an actor who had played the Gipper in a film about Rockne. The actor was Ronald Reagan, and he became president.

The statue came in 2006. Its twin stands in Indiana, and has bits of steel melted into the bronze, from a carriage that his father built in Voss the year Knut was born.`,
      source: 'https://magazine.nd.edu/stories/sculpting-rockne/',
    },
    jazz: {
      name: 'Skis off, trumpet out',
      icon: '🎷',
      difficulty: 'hidden',
      clue: 'There is still snow in the hills, but near the station somebody has opened a window. That is not a ski boot tapping.',
      fact: 'Every spring, on the weekend before Easter, Voss fills up with jazz. Vossajazz began in 1974, on the same weekend as a World Cup race in alpine skiing. Fiddlers from the valleys play with the saxophones, and it sounds as if they always did.',
      more: `Voss was a town of musicians long before that. Fiddlers here played for weddings that went on for days, and nobody could leave before the music did.

Each year the festival orders a brand new piece from a Norwegian composer. Some of them have gone on to be heard around the world. The trumpeter Nils Petter Molvær’s record Khmer began as an order from Voss.`,
      source: 'https://en.wikipedia.org/wiki/Vossajazz',
    },
  },
  sights: {
    gondola: {
      name: 'The gondola to Hangurstoppen',
      icon: '🚠',
      fact: 'You step off the train, walk up a stair, and step into a gondola. Less than nine minutes later you are 820 metres above the sea. Skiers used to have to get to the slope. Here the slope has come to the railway station.',
      more: `It opened in 2019. The old cable car up the same mountain had two cabins, a red one called Dinglo and a blue one called Danglo. They are missed.

In winter people ski all the way down to the town. In summer they ride bikes down, or hang under a paraglider, or simply walk up and take the gondola home.

There is a restaurant at the top. From its terrace you see the lake, the town and, quite often, somebody jumping off something.`,
      source: 'https://www.visitvoss.no/en/easy-access-mountains-voss-gondola',
    },
    church: {
      name: 'Vangskyrkja',
      icon: '⛪',
      fact: 'In 1271 the king wrote to Voss that he was pleased to hear about the new stone church, and could they please finish it. It took them until 1277. The steeple, eight-sided and all of wood, was put on in the early 1600s.',
      more: `The stone cross not far away is older still. King [Olav](olav) is said to have come in 1023 to make the people Christian, and to have put it up to show that he was done.

In April 1940 German planes bombed Voss, and the old wooden town around the church burned down. That is why the houses here are so much younger than the church. The church itself came through nearly unhurt. It is used to being the oldest one in the room.`,
      source: 'https://snl.no/Voss_kirke',
    },
    veko: {
      name: 'The week everybody jumps',
      icon: '🪂',
      fact: 'At the end of June comes Ekstremsportveko, the extreme sports week, the largest of its kind in the world. It began in 1998 with rafting, kayaks, parachutes and paragliders. Now there are around 30 contests, and concerts at night.',
      more: `Why here? Because everything you can fall off, into or down is close together: rivers, cliffs, waterfalls, an airfield, and wind that comes up the valley in the afternoon.

Families sit on the grass with ice cream and look up.

If you would like to try, you can jump strapped to somebody who has done it a few thousand times. They do the pulling. You do the screaming.`,
      source: 'https://ekstremsportveko.com/en/info/about-us',
    },
    tvinde: {
      name: 'Tvindefossen',
      icon: '✨',
      fact: 'A waterfall that comes down a staircase of rock, 116 metres high. In the 1990s word got around that the water made you young again, and good for more than that. Up to 200,000 people a year came with bottles and cans.',
      more: `Many came from Japan, Russia and the United States. They filled up, drank, and looked in the mirror of the bus.

No one has ever measured any effect. On the other hand, no one has complained. It is clean, it is cold, and after the walk across the wet stones you do feel wide awake.

The rumour has died down a bit, but keep an eye on the older people at the campsite.`,
      source: 'https://en.wikipedia.org/wiki/Tvindefossen',
    },
    loft: {
      name: 'Finnesloftet, the party house',
      icon: '🍻',
      fact: 'The timber for this house was cut in the winter of 1295. It was built for one thing: parties. Some 50 guests could sit upstairs along a table shaped like a horseshoe. It could be hired, too, if your own place was too small.',
      more: `Food was cooked in another building, because of the fire. Beer was kept downstairs, which must have made the stairs interesting.

The upper floor is built with upright planks, like a [stave church](stavechurch). It is the only house in the country that is built that way and is not a church. Woven hangings covered the walls, and the light came from the door and from candles.

More than 700 years later, the floor still holds.`,
      source: 'https://fortidsminneforeningen.no/en/museum/finnesloftet/',
    },
  },
})
