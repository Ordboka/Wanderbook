import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Telemark',
  kind: 'area',
  tagline: 'Skis, trolls, fiddles and a sea serpent: from white-painted harbours, up a canal and into the mountains where people learned to turn.',
  coords: [59.45, 8.6],
  was: ['norway/rjukan#finn', 'norway/rjukan#locks', 'norway/rjukan#rose', 'norway/rjukan#flame'],
  secrets: {
    flame: {
      name: 'Fire from the fireplace',
      icon: '🔥',
      difficulty: 'medium',
      clue: 'In the middle of the county stands a small log cottage. It has not snowed yet, but people on skis are already queuing for a light.',
      fact: 'The torch for the 1952 Winter Olympics in Oslo was not lit in Greece, but in the fireplace of a cottage in [Morgedal](morgedal). Then 94 skiers carried it to the city, one after another, for about 225 kilometres.',
      more: `It was the first torch relay of any Winter Games. The cottage was chosen because Sondre Norheim was born there in 1825. He was a poor farmer who bent and turned on his skis like nobody before him, and made people want to try.

The International Olympic Committee calls it a “symbolic” flame, since a proper one has to come from Olympia. Nobody in Morgedal seems to have lost any sleep over it. The fireplace was used again for the Games of 1960, and for a relay in 1994.`,
      source: 'https://en.wikipedia.org/wiki/1952_Winter_Olympics_torch_relay',
    },
    rose: {
      name: 'Hold still, cow',
      icon: '🌹',
      difficulty: 'medium',
      clue: 'He was only asked to do the door.',
      fact: 'Rose painting, “rosemaling”, bloomed in Telemark in the 1700s and 1800s. Painters walked from farm to farm and covered walls, chests and bowls with curling leaves and flowers that no gardener has ever seen.',
      more: `In Telemark the pattern is rarely the same on both sides. One big curl sets off, others grow out of it, and flowers appear where the brush felt like it.

The painters were often poor men with a rare skill. Some of their work has survived for two centuries: whole rooms where the ceiling, the bed and the cupboard are in flower while it snows outside.

It moved to America with the emigrants, and there are still classes in it in the American Midwest. As far as we know, no cows were painted.`,
      source: 'https://en.wikipedia.org/wiki/Rose-painting',
    },
    selma: {
      name: 'Selma, probably',
      icon: '🐉',
      difficulty: 'easy',
      clue: 'The lake at Seljord is as smooth as glass. Except there. And there. And there.',
      fact: 'A sea serpent called Selma is said to live in the lake Seljordsvatnet. The oldest written report is from 1750, when it swam rings around a man in a rowing boat. Since 1989 it has been on the municipality’s coat of arms.',
      more: `Most sightings come on hot, still summer days, when the lake is like a mirror and people have time to look at it. Sceptics say waves. Others say otters, or a log with ambitions.

The photographs look mostly like waves. But there is a tower by the lake for those who want to watch for themselves, and you can sit in it for as long as you like.

Nobody has ever been eaten.`,
      source: 'https://en.wikipedia.org/wiki/Selma_(lake_monster)',
    },
    dream: {
      name: 'He slept for thirteen days',
      icon: '😴',
      difficulty: 'medium',
      clue: 'By a white church south of the canal somebody has gone to bed in the open air. Do not wake him before Epiphany.',
      fact: 'Olav Åsteson falls asleep on Christmas Eve and wakes on the thirteenth day. Then he rides to church and tells what he saw: a high bridge, a moor full of thorns, and the far side of death. The Dream Ballad was sung in Telemark for centuries.',
      more: `In the 1840s two collectors, Jørgen Moe and the priest Magnus Landstad, went round and wrote down what people here still knew by heart. One of the singers was Maren Ramskeid from Kviteseid.

Nobody knows who made it, but it probably comes from the late Middle Ages. More than a hundred versions exist, most of them small scraps. Norwegians call it Draumkvedet, and people still gather to hear it sung at Christmas.

What Olav learns is not complicated: be kind while you can. If you gave away shoes, you will not walk barefoot through the thorns.`,
      source: 'https://snl.no/Draumkvedet',
    },
    whetstone: {
      name: 'Sharp business',
      icon: '🪨',
      difficulty: 'medium',
      clue: 'Above the big yellow hotel at Dalen there is a very small church, and next to it somebody who is improving an axe.',
      fact: 'The mountain at Eidsborg splits into long, fine-grained sticks that are perfect for sharpening knives. People have quarried whetstones here since the Viking Age. They have been found all over Europe, and the last quarry closed around 1950.',
      more: `A Viking could do without many things, but not without a sharp edge. Everybody carried a whetstone, often on a string in the belt, so this was a safe thing to sell.

The stones went down to the lake and on to the coast. The town of Skien grew partly by shipping them.

The small [stave church](stavechurch) in Eidsborg is from the 1200s. Even its walls are covered with wooden shingles, like the scales of a fish. There is a museum beside it with more about the stones.`,
      source: 'https://www.visittelemark.com/vest-telemark-museum/inspiration/whetstone-quarry',
    },
    miller: {
      name: 'The miller’s boy',
      icon: '🎻',
      difficulty: 'hidden',
      clue: 'High in the west, by a lake in the mountains, a poor man plays so well that even the stream stops to listen.',
      fact: 'Torgeir Augundsson was a miller’s son who played the [Hardanger fiddle](fiddle) like nobody else, so people said he had learned it from a spirit in a waterfall. In 1849 he became the first folk fiddler to play on a concert stage in the capital.',
      more: `Everybody called him Myllarguten, “the miller’s boy”, all his life. He is said to have made his first fiddle when he was four, and played at weddings from about eight.

The violin star Ole Bull heard him, wrote down his tunes, and invited him to that concert. It was packed. With the money Myllarguten bought a farm up here in Rauland. He was a much better fiddler than farmer, and lost it again.

He died poor in 1872. Fiddlers still play his tunes, and try to work out how he did it.`,
      source: 'https://snl.no/Myllarguten',
    },
    volcano: {
      name: 'A volcano in your pocket',
      icon: '🌋',
      difficulty: 'hidden',
      clue: 'Some of the hills by Ulefoss are unusually red. A geologist has just hugged one of them.',
      fact: 'The farmland at Fen lies on the root of a volcano that died about 580 million years ago. In it is the largest known deposit of rare earth elements in Europe: metals that make the magnets in telephones, electric cars and wind turbines.',
      more: `Rare earths are not especially rare, but they are hardly ever gathered in one spot, and it is difficult to separate them. Most of them come from China. So Europe is very interested in this small place. In 2026 the company that explores it raised its estimate to almost 16 million tonnes.

People have dug here before. From 1652 to 1927 it was for iron, in the hills that are still red.

There is no mine yet. Nobody has quite decided what to do about the fact that people live on top of it.`,
      source: 'https://www.mining.com/rare-earths-norway-says-fen-resource-81-larger/',
    },
  },
  sights: {
    finn: {
      name: 'Heddal stave church',
      icon: '🧌',
      fact: 'Heddal has the largest [stave church](stavechurch) in Norway. Legend says a stranger built it in three days. His price: the sun and the moon, or the farmer’s life, unless the farmer could guess his name.',
      more: `The farmer, Raud Rygi, was in trouble. The church shot up, and he had no name to offer. Walking in the fields in despair, he heard a woman inside a hill singing to her child about its father, Finn, who would soon bring home the moon.

So Raud went back to the church, slapped a pillar and said: “Hey, Finn, this one is crooked!” The [troll](trolls) was furious, but a deal is a deal. He could not stand church bells either, so he took his family and moved to another mountain.

The church is from the early 1200s, and still in use.`,
      source: 'https://en.wikipedia.org/wiki/Heddal_Stave_Church',
    },
    locks: {
      name: 'The Telemark Canal',
      icon: '🚢',
      fact: 'The Telemark Canal lifts boats 72 metres, from the sea towards the mountains, through 18 locks. In a lock you shut the gate behind the boat, let in water and wait. The old passenger boat Victoria has worked here since 1882.',
      more: `The biggest staircase is at Vrangfoss: five locks in a row, 23 metres up. The gates there are still worked by hand.

The first part of the canal opened in 1861, and the rest in 1892. Timber floated down it and people travelled up it. The whole trip, from Skien to Dalen, is 105 kilometres and takes most of a day, which is the point.

Halfway across Telemark lies [Morgedal](morgedal), where people were in more of a hurry.`,
      source: 'https://en.wikipedia.org/wiki/Telemark_Canal',
    },
    kragero: {
      name: 'Kragerø and its islands',
      icon: '🌅',
      fact: '[Edvard Munch](munch) came here in 1909, straight from a clinic for his nerves. He looked out over the skerries at sunrise, felt better, and painted The Sun: a picture as big as a wall, and with nobody screaming in it.',
      more: `He stayed until 1915 and worked outdoors in all weathers. He is said to have called Kragerø “the pearl among the coastal towns”, and the town has not let anybody forget it.

Another painter was born here, in 1857: [Theodor Kittelsen](kittelsen), who decided what [trolls](trolls) look like. His childhood home is a museum.

White wooden houses climb over the rocks around the harbour, and there are islands everywhere. The long flat one, Jomfruland, is a heap of gravel that the ice left behind. In summer the town is so full of boats that you could almost walk across it.`,
      source: 'https://www.visitnorway.com/listings/in-the-footsteps-of-edvard-munch/10061/',
    },
    dalen: {
      name: 'Dalen Hotel',
      icon: '🏰',
      fact: 'At the very end of the canal, far from everywhere, stands a yellow hotel with towers and dragons on the roof. It opened in 1894 for travellers who came by boat, and kings and an emperor were among the guests.',
      more: `Before the railway, one of the main routes between east and west Norway went through here: by boat up the canal, and then over the mountains by horse. So the last stop needed a proper hotel.

The architect, Haldor Børve, gave it verandas, turrets, a stained glass ceiling and dragons like those on a [stave church](stavechurch). In the war it was taken by the Germans, and afterwards it fell apart. It opened again in 1992.

Every evening one small table is laid for a guest who never comes down. She is called the English Lady and is said to live in room 17. Her story is a sad one. The staff light a candle for her.`,
      source: 'https://en.wikipedia.org/wiki/Dalen_Hotel',
    },
    notodden: {
      name: 'Notodden, a long way from Mississippi',
      icon: '🎸',
      fact: 'In 1988 thirteen blues lovers in the factory town of Notodden promised the bank that they would pay if their festival lost money. It did not. It became one of the best-known in Europe, with a sister town in the Mississippi Delta: Clarksdale.',
      more: `Blues came from the cotton fields of the American South. What is it doing here? Notodden also knew about hard work, shift whistles and rivers. Norsk Hydro opened its first factory here in 1905, and the town is on the [World Heritage List](worldheritage) together with Rjukan.

The factories closed one by one, and the town needed a new tune. Every August it fills with guitars.

The Mississippi Blues Trail, which marks the places that matter in the history of the blues, put up its first sign outside America in Notodden.`,
      source: 'https://en.wikipedia.org/wiki/Notodden_Blues_Festival',
    },
    norheim: {
      name: 'Sondre Norheim’s slope',
      icon: '⛷️',
      fact: 'Skiers all over the world know the word Telemark. In a telemark turn you slide one ski forward, bend both knees and lift the back heel. Sondre Norheim from [Morgedal](morgedal) made it famous in the 1860s.',
      more: `Ski jumpers still land that way: one foot in front of the other, knees bent, arms out. It is called a telemark landing. Five judges give up to 20 points each, and landing with your feet side by side costs you at least two.

Norheim was a tenant farmer, a carpenter and a wood carver. He made shorter skis with a waist, and bindings of twisted twigs around the heel. Until then a ski was mostly a way of getting to the neighbours. Now you could turn it, and jump without losing it.

People in Morgedal raced down hills full of bumps and trees. In 1868 Norheim went on skis to the capital, three days away, and won there too. A newspaper wrote that even the trees shook when he jumped.

Life as a tenant was hard, and in 1884 he left for America with his family. He ended up on the prairie of North Dakota, which is very flat. They say there was always a pair of skis outside his door.

The barn and the score cards are our addition.`,
      source: 'https://nbl.snl.no/Sondre_Norheim',
    },
    treetops: {
      name: 'A walk in the treetops',
      icon: '🌲',
      fact: 'In Fyresdal, where about 1,250 people live, a wooden path a kilometre long climbs through the forest on tall legs. It ends in a big ring, 15 metres above the ground. It was made so gentle that anybody can roll all the way up in a wheelchair.',
      more: `It opened in 2023 and was the first of its kind in Norway. The Danish architects let it wind between the pine trees, so that you pass first the roots, then the trunks and at last the tops.

More than 120,000 people came in the first years. That is about a hundred visitors for each person in the village.

From the ring you look out over the lake Fyresvatnet and a great deal of forest. Bring a packed lunch. The squirrels are at eye level.`,
      source: 'https://doga.no/en/tools/inclusive-design/cases/treetopwalk',
    },
  },
  topics: {
    morgedal: {
      name: 'Morgedal',
      when: 'Village, the cradle of skiing',
      text: 'In the 1800s the farmers here turned skiing from a way of getting about into a sport, with jumps and turns. The kneeling “telemark” turn is named after the region. For the Winter Olympics in 1952 and 1960 the flame was lit not in Greece, but in the fireplace of a small cottage in Morgedal. It was used again in 1994, for a national torch relay.',
      source: 'https://en.wikipedia.org/wiki/Morgedal',
    },
    fiddle: {
      name: 'The Hardanger fiddle',
      when: 'Folk instrument',
      text: 'It looks like a violin that has been to a party: mother-of-pearl, black ink flowers, and often a lion’s head at the top. Under the strings you play lie four or five more that nobody touches. They hum along by themselves, so that one fiddler sounds like several. It has been the instrument for dances and weddings in Telemark and western Norway for centuries.',
      source: 'https://en.wikipedia.org/wiki/Hardanger_fiddle',
    },
    gaustatoppen: {
      name: 'Gaustatoppen',
      text: 'The mountain above Rjukan, 1,883 metres high, and the highest in Telemark. On a clear day you can see nearly one sixth of mainland Norway from the top.',
      source: 'https://en.wikipedia.org/wiki/Gaustatoppen',
      coords: [59.854, 8.649],
      across: 160,
    },
    notodden: {
      name: 'Notodden',
      text: 'An industrial town in Telemark. The company Norsk Hydro was founded here, and every year there is a big blues festival. Just west of the town stands Heddal, the largest stave church in Norway.',
      source: 'https://en.wikipedia.org/wiki/Notodden_Municipality',
      coords: [59.56, 9.26],
      across: 180,
    },
  },
})
