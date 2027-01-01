import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Buskerud',
  kind: 'area',
  tagline: 'One long slope from the roof of southern Norway to a small fjord. Trees, trains, silver and hats all come down it, though the hats are kicked.',
  coords: [60.253, 9.047],
  secrets: {
    kast: {
      name: 'Mind your hat',
      icon: '🎩',
      difficulty: 'easy',
      clue: 'High up in Hallingdal somebody is standing on a chair, holding a hat on a stick. That is not where hats belong.',
      fact: 'In the valley of [Hallingdal](hallingdal) men have long danced the halling. At its high point one of them spins, throws himself backwards and kicks a hat off a stick. The best are said to reach nearly three metres.',
      more: `The dancer decides how high the hat shall be before he tries. It is usually a girl who holds the stick, and it takes a certain calm: a shoe is coming.

The kick is called a “hallingkast”. In the finest version both feet hit the floor together just before take-off, like a stamp.

For the rest of the dance he crouches, spins and jumps on his own, to a fiddle, and tries to look as if it is no trouble. For a long time the books said it was a dance for men. Women have done it too, and plenty of them do now.`,
      source: 'https://no.wikipedia.org/wiki/Hallingkast',
    },
    bear: {
      name: 'An itch in the forest',
      icon: '🐻',
      difficulty: 'easy',
      clue: 'East of Flå a big spruce is shaking, and there is no wind.',
      fact: 'The deep forest of Vassfaret was the last place in this part of Norway where bears held out. One was shot in 1956. In 1990 and 1991 scientists walked over 3,000 kilometres looking for tracks, and found none. Today’s bears live in a park next door.',
      more: `People lived in Vassfaret too, on farms so far from anybody that the last of them gave up in 1921. The stories about them and their furry neighbours have filled many books.

The bear park at Flå opened in 1997, when two farmers gave some of their land to it. The bears eat, bathe and quarrel in front of guests all summer. In winter they do what bears do, and sleep.

A bear rubs its back against a tree to leave its smell there, a sort of note to other bears. It also looks very pleasant.`,
      source: 'https://www.bearbiology.org/download/the-vassfaret-brown-population-in-central-south-norway-no-longer-detectable/',
    },
    heat: {
      name: 'A very warm day in Nesbyen',
      icon: '🌡️',
      difficulty: 'medium',
      clue: 'Most people bring a warm sweater to Hallingdal. In Nesbyen one person has brought a parasol.',
      fact: 'The hottest day ever measured in Norway was not at the seaside. It was here in Nesbyen, deep in a mountain valley, on 20 June 1970: 35.6 degrees. Only one other place has managed the same, 49 years later.',
      more: `The sea keeps the coast cool in summer and mild in winter. Far from it, between high valley sides, the air can stand still and bake.

The place that caught up was Laksfors in the north, in July 2019. That is nearly as far north as the [Arctic Circle](arcticcircle), which did not please everybody.

It works the other way too. In winter the cold sinks down into the valley and stays there, and the parasol goes back into the shed.`,
      source: 'https://www.lifeinnorway.net/temperature-record-equalled/',
    },
    model: {
      name: 'Please sit still',
      icon: '🎨',
      difficulty: 'medium',
      clue: 'By a small lake in Sigdal a man is painting an old tree stump. The stump is being very patient.',
      fact: 'If you picture a Norwegian [troll](trolls), you probably picture one by [Theodor Kittelsen](kittelsen). He lived here at Lauvlia, above the lake Soneren, from 1899 to 1910, and painted some of his best-known pictures from what he saw in these woods.',
      more: `He is said to have decided once and for all what trolls look like: big noses, moss on the back, and a face you nearly took for a rock.

They were some of the best years of his life as an artist, but trolls do not pay well. In 1910 the family had no money left and had to give up the house. In 2024, more than a hundred years after his death, one of his pictures was sold for 36 million kroner.

Lauvlia is a museum now. His own carvings and paintings are still on the walls.`,
      source: 'https://en.wikipedia.org/wiki/Theodor_Kittelsen',
    },
    ice: {
      name: 'Play it before it melts',
      icon: '🧊',
      difficulty: 'medium',
      clue: 'There is a concert on the ice near Geilo. The musicians wear mittens, and nobody dares to breathe on the harp.',
      fact: 'In 2006 the first festival for music on ice was held in Geilo. Horns, drums and harps are carved out of blocks from frozen lakes, with a chainsaw to begin with. When the concert is over, the instruments go back to being water.',
      more: `The idea came from the percussionist Terje Isungset. According to him it has to be real, natural ice. Ice from a freezer sounds dead.

Nobody knows quite how an instrument will sound before it is finished. The warm breath of the player slowly changes it, too, so no two evenings are the same.

Milder winters made it hard to build concert halls of snow in Geilo, and the festival moved up to [Finse](finse), where it is colder. Since 2021 it has been back in [Hallingdal](hallingdal), in the mountains above Ål.`,
      source: 'https://en.wikipedia.org/wiki/Ice_Music_Festival',
    },
    logs: {
      name: 'Up the hill with it',
      icon: '🪵',
      difficulty: 'medium',
      clue: 'Water runs downhill, and so do logs. Behind the lake at Åsa, somebody has changed their mind.',
      fact: 'The rivers here carry timber to Drammen. A landowner in the 1800s wanted his logs in [Christiania](kristiania), now Oslo. So he built a chain of water wheels at Åsa that dragged them up a mountainside, 3.1 kilometres, and over to another river.',
      more: `The man was Peder Anker, and the machine was called “Kjerraten”. The logs rode on a long iron chain, from one great wheel to the next. Each wheel was eight metres tall. They climbed nearly 400 metres.

It was one of the wonders of its time, and ran until about 1850. It did not make him rich. While it was being built the British navy closed the sea to Norway’s ships, and the timber trade fell to pieces.

There is a path along the old track. Going up it, you will feel some sympathy for the logs.`,
      source: 'https://lokalhistoriewiki.no/wiki/Kjerraten_i_Åsa',
    },
    coins: {
      name: 'It fell through the floor',
      icon: '🪙',
      difficulty: 'hidden',
      clue: 'By the old church in Uvdal a boy is lying on his stomach, looking for something. He is about 800 years too late.',
      fact: 'When archaeologists looked under the floor of the church in Uvdal in 1978, they found 552 coins, many of them more than 700 years old. People had dropped them on their way to the collection, and the gaps between the boards were wide.',
      more: `More than a hundred came from the time of King Håkon Håkonsson, who ruled from 1217 to 1263. Two were even older than the church. They lay in a hole left by a post from the building that stood here before.

A floor like that is the best diary a village could keep. There were buckles, brooches and needles down there too, and a small badge of lead with a picture of [St Olav](olav), brought home by somebody who had walked all the way to his grave in Trondheim.

None of it was put there on purpose. There must have been some whispering.`,
      source: 'https://no.wikipedia.org/wiki/Uvdal_stavkirke',
    },
    steam: {
      name: 'The detour that stayed',
      icon: '🚂',
      difficulty: 'medium',
      clue: 'A puff of white smoke by the southern end of Krøderen. The timetable says 1909, and the train is on time.',
      fact: 'For a year and a half the way from Bergen to Oslo went by train, then by steamboat down the lake Krøderen, then by train again. When the missing rails were ready in 1909, everybody forgot this little line. That is why it is still here.',
      more: `The Krøder Line opened in 1872 to carry timber, and is 26 kilometres long. The last ordinary passengers got off in 1958.

Then the enthusiasts moved in. They have run old trains here since 1977, with steam, polished brass and wooden carriages. In 1985 parliament decided that the line should be kept for ever as a museum.

The conductor wears a uniform and punches your ticket. The coal dust in your hair is free.`,
      source: 'https://no.wikipedia.org/wiki/Krøderbanen',
    },
  },
  sights: {
    train: {
      name: 'The Bergen Line',
      icon: '🚆',
      fact: 'The railway from Oslo to Bergen climbs through all of [Hallingdal](hallingdal) and up to 1,237 metres above the sea. About 100 kilometres of it lie above the highest trees. In winter the snow has to be cut away before the train can pass.',
      more: `It was opened by King Haakon in November 1909. He called it the masterpiece of his generation. Two years earlier an official train had tried the mountain, met the snow, and had to turn round.

The worst places were given wooden roofs over the rails, and later tunnels. The ploughs have a wheel of blades in front, taller than a person, which eats its way in and throws the snow off to the side.

The railway made Geilo. Before 1907 it was a few farms. Then there was a station, then an inn with a handful of beds, and then the skiers came.`,
      source: 'https://en.wikipedia.org/wiki/Bergen_Line',
    },
    hemsedal: {
      name: 'Hemsedal',
      icon: '⛷️',
      fact: 'Norwegians call Hemsedal “the Scandinavian Alps”. Alpine people smile a little, then they go up and stop smiling. Three peaks, some 50 slopes, and snow from November until the birches turn green.',
      more: `It lies in a side valley, high up. The road goes on over the mountains to the west coast, and is one of the few that try to stay open all winter.

Hemsedal has one of the highest places in northern Europe where people live all year. The hamlet of Lykkja lies between 850 and 935 metres above the sea. In the Alps that would be nothing. This far north it is where the trees give up.

In autumn, before the snow, the whole valley turns yellow and red for about two weeks. People drive here only to look.`,
      source: 'https://www.visitnorway.com/listings/ski-star-hemsedal-adventures-all-year-round/232056/',
    },
    vikersund: {
      name: 'The ski flying hill at Vikersund',
      icon: '🦅',
      fact: 'This is one of the two biggest ski jumps in the world. In 2017 Stefan Kraft of Austria flew 253.5 metres here, more than two football pitches, and was in the air for about eight seconds. Nobody beat it for eight years.',
      more: `From about 185 metres it is not called ski jumping any more, but ski flying. The jumpers lie on the air with their skis in a V, and the hill falls away below them at nearly the same angle. They are never very high above it. That does not help the nerves.

Minutes before Kraft, the Norwegian Robert Johansson had set a record of 252 metres. He has a splendid moustache. He held the record for a few minutes.

In 2025 the record moved to Planica in Slovenia. The two hills have been taking it from each other for years, and a rebuilt hill usually follows.`,
      source: 'https://en.wikipedia.org/wiki/Vikersundbakken',
    },
    blue: {
      name: 'Blaafarveværket, the blue works',
      icon: '🫖',
      fact: 'The blue on fine porcelain had to come from somewhere, and in the 1830s most of it came from here. Cobalt from the hills behind was melted into a deep blue powder. This works made 80 per cent of all the cobalt blue in the world.',
      more: `The king founded it in 1776, not least because his porcelain factory in Copenhagen needed blue. Cobalt was worth more than silver.

At its peak about 2,000 people lived from it, and it was the largest company in Norway. In 1839 it laid one of the country’s first railways, to bring ore out of the mountain. There was no engine. Then somebody invented a cheap artificial blue, and in 1849 the money ran out.

The name means “the blue colour works”, spelt the old way. The furnaces by the waterfall are a museum now, and you can walk into the mines.`,
      source: 'https://no.wikipedia.org/wiki/Blaafarveværket',
    },
    uvdal: {
      name: 'Uvdal, plain outside',
      icon: '⛪',
      fact: 'From outside it is a small brown [stave church](stavechurch) from about 1168. Open the door and it is a garden. Walls, ceiling and pulpit are covered in painted vines and flowers, added from the 1600s on, one layer of joy after another.',
      more: `There were hundreds of churches like this once, and 28 are left. Five of them stand in this one county: Torpo in [Hallingdal](hallingdal), and Uvdal, Nore, Rollag and Flesberg like pearls on a string down the valley of [Numedal](numedal).

When Uvdal grew, the old church was not pulled down. It was made longer, then wider, with the same timber used again. The wood was so fresh when they built it that it dried and shrank afterwards, which is how we know the year.

Medieval farmhouses and storehouses stand along the road here too, more than in most places. Nobody was rich enough to replace them.`,
      source: 'https://fortidsminneforeningen.no/en/museum/uvdal-stave-church/',
    },
    fridheim: {
      name: 'Villa Fridheim',
      icon: '🐐',
      fact: 'A timber merchant built this holiday home on an island in the lake in the 1890s, with towers, gables and 1,000 square metres. It became a museum of [fairy tales](moe), which seems fair. It has a bridge, so there ought to be goats.',
      more: `Svend Haug had started with nothing and ended up selling planks as far away as Australia. He never got to enjoy the house: he died while it was being built. His widow Thea finished it and moved in.

Later it was a hotel, and then nothing at all for many years. It stood empty by the lake and looked haunted, until it was mended and filled with trolls.

As for the goats: in the best-known of all Norwegian tales, three billy goats have to cross a bridge, one by one, and a troll lives under it. Each says that a bigger one is coming. The third one is telling the truth.`,
      source: 'https://no.wikipedia.org/wiki/Villa_Fridheim',
    },
    view: {
      name: 'The King’s View over Tyrifjorden',
      icon: '👑',
      fact: '[King Karl Johan](karljohan) was led up here in 1832, and liked what he saw so much that it has been called the King’s View ever since. The “fjord” below is no fjord at all. It is a lake, and only one in Norway holds more water.',
      more: `The old road to Bergen went up this cliff, through a crack so steep that horses had to stop and think. Travellers from all over Europe wrote home about the view.

For some years you could ride up in a lift where every passenger stood in a barrel. It closed in 1977, and people have missed it since.

There are 68 islands and rocks in the lake. On autumn mornings it is often full of fog, and the first ones to come up see only a white sea with a few hills in it. Wait a little.`,
      source: 'https://no.wikipedia.org/wiki/Kongens_utsikt',
    },
  },
  topics: {
    rosemaling: {
      name: 'Rosemaling',
      when: 'Say “roo-se-maa-ling”',
      text: '“Rose painting”: leaves, curls and flowers painted on chests, bowls and whole rooms. It came to the valleys in the 1700s, and every valley has its own way of doing it. In Hallingdal the painters like an orange-red ground, strong colours and black leaves. The first great master here was Herbrand Sata from Ål. His sons painted too.',
      source: 'https://snl.no/Herbrand_Sata',
    },
    hallingdal: {
      name: 'Hallingdal',
      text: 'One of the big valleys of eastern Norway. It runs from the lake Krøderen up to Hardangervidda, and the railway between Oslo and Bergen follows it. Six municipalities share it: Flå, Nesbyen, Gol, Hemsedal, Ål and Hol.',
      source: 'https://en.wikipedia.org/wiki/Hallingdal',
      coords: [60.633, 8.9],
      across: 260,
      area: true,
    },
    numedal: {
      name: 'Numedal',
      text: 'The valley north of Kongsberg, with three municipalities in it: Flesberg, Rollag, and Nore og Uvdal. It is the next valley to Hallingdal, with mountains in between.',
      source: 'https://en.wikipedia.org/wiki/Numedal',
      coords: [60.1, 9.1],
      across: 220,
      area: true,
    },
  },
})
