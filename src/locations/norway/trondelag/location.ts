import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Trøndelag',
  kind: 'area',
  tagline: 'Barley fields round a calm fjord, coffee with something in it, and more loud guitars than such a quiet place should have.',
  coords: [63.969, 10.66],
  was: ['norway/bodo#eaglechild'],
  secrets: {
    mitten: {
      name: 'The star from Selbu',
      icon: '🧤',
      difficulty: 'easy',
      clue: 'South-east of Trondheim something woollen is hanging out to dry. It waves back.',
      fact: 'In 1857 Marit Emstad, a teenager from the village of [Selbu](selbu), knitted a star with eight petals into her mittens, black on white, and wore them to church. Soon the whole village was knitting it. Today it is on jumpers, hats and socks all over Norway.',
      more: `The star itself is older. It is found in pattern books from Italy and Germany from the 1500s on. Marit’s idea was to knit it in two colours, on mittens.

At a wedding in Selbu every man among the guests used to get a pair, made by the bride or another woman. The mittens hung on show in the attic, so that everybody could see who knitted best. Unmarried women were sometimes told to knit for an unmarried man. No pressure.

By the 1930s up to 3,000 people here lived mainly from knitting. In 2014, 68 women made the biggest pair in the world, each mitten taller than any door. You need a pair for the record. Nobody could say why anyone would want just one.`,
      source: 'https://www.visitnorway.com/typically-norwegian/knitting/selbuvotter/',
    },
    eaglechild: {
      name: 'The girl on the ledge',
      icon: '🦅',
      difficulty: 'medium',
      clue: 'Far north, a small girl is playing outside a farm on an island of rust-coloured rock. Something with very wide wings is watching.',
      fact: 'On 5 June 1932 three-year-old Svanhild vanished on the island of Leka. She was found hours later, asleep on a ledge high in the mountain, without a scratch to speak of. People said a sea eagle had carried her there. They are still arguing about it.',
      more: `The whole island went out searching. An eagle circling over the mountain made them look up there.

Could it be true? A sea eagle weighs five or six kilos, and usually has trouble with anything much heavier than a big fish. Some zoologists who looked into the case believed it all the same. Experts today say it is impossible. In 1980 a test showed that a child of three could have walked to the place by herself in the time she was gone.

Svanhild lived until 2010, and kept the little dress she had been wearing. She believed the story all her life, but said she could not remember any of it.

The mountain is strange enough without an eagle. It was once the floor of an ocean, about 500 million years ago, and is Norway’s geological national monument.`,
      source: 'https://lokalhistoriewiki.no/wiki/Ørnerovet_på_Leka',
    },
    karsk: {
      name: 'Now you see it',
      icon: '☕',
      difficulty: 'medium',
      clue: 'In the south-west a farmer has parked his van by a red barn. He is staring into a cup, looking for his money.',
      fact: 'How to make “karsk”: put a coin in a cup. Pour in coffee until you can no longer see the coin. Then pour in moonshine until you can. It is a joke, and it is what people here will tell you when you ask for the recipe.',
      more: `The drink is known all over Norway under other names. In Trøndelag it is close to being a flag. The usual version is weak coffee, strong spirits and a little sugar, and it belongs to village parties, elk hunts and long evenings.

Making spirits at home is against the law in Norway. Traditionally that did not stop anybody. In 1996 there was a campaign against it, and more than half of the mayors in the north of the county said no, thank you, they would rather not sign.

In 2018 the first known Norwegian championship in karsk was held in Stjørdal, near Trondheim, at a coffee festival. With legal spirits, naturally.`,
      source: 'https://snl.no/kaffedoktor',
    },
    cheese: {
      name: 'The quiet cheesemakers',
      icon: '🧀',
      difficulty: 'medium',
      clue: 'Four men in white and black live among the fields inland from the fjord. They do not say much, but something smells wonderful.',
      fact: 'In 2009 four French monks moved to a field near Levanger. Monks had lived there in the Middle Ages, 500 years before. They brought a cheese recipe from their old monastery, borrowed a self-service shop from Norwegian habits, and trust you to pay.',
      more: `The monks belong to a strict order that lives by prayer, silence and work, and their work is cheese. The milk comes unpasteurised from farms next door. The cheese is washed again and again while it ripens, for seven or eight weeks. That gives it an orange rind and a smell with opinions.

The mother house is Cîteaux in Burgundy, where the whole order began in 1098. It had not founded a new monastery itself for more than 500 years. Then it chose a hillside in Norway with snow on it.

The ruins of the first Munkeby stand a short walk away. They were a quarry for a while, as old monasteries often are.`,
      source: 'https://en.wikipedia.org/wiki/Munkeby_Abbey',
    },
    fosen: {
      name: 'The reindeer that won in court',
      icon: '⚖️',
      difficulty: 'medium',
      clue: 'On the hills between the fjord and the ocean, big white wings go round and round. The locals with antlers keep their distance.',
      fact: 'On [Fosen](fosen) stands one of Europe’s biggest wind farms on land, on hills where [Sámi](sami) reindeer spend the winter. In 2021 all eleven judges of the Supreme Court agreed: it broke the herders’ right to live by their own culture.',
      more: `The case was hard, because everybody had a good argument. Wind power is clean, and the world needs it. But reindeer stay away from the turbines, and without winter grazing there is no herd, and without a herd there is little left of a way of life that is far older than the electricity.

The turbines were already turning. When nothing had happened after 500 days, young Sámi sat down in the doorways of the ministries in Oslo. The government said sorry in 2023.

The next winter the herders and the companies made peace. The turbines stay. The herders get other winter land, and may say no when the licences run out in about 20 years.`,
      source: 'https://www.domstol.no/en/supremecourt/rulings/2021/supreme-court-civil-cases/hr-2021-1975-s/',
    },
    jamtland: {
      name: 'The bit that got away',
      icon: '🪢',
      difficulty: 'hidden',
      clue: 'Follow the dotted line in the east. Two people have found the end of a rope each, and a stone that will not make up its mind.',
      fact: 'The Swedish county across the border, Jämtland, belonged to Norway for more than 400 years. In 1645 a lost war gave it to Sweden. Since 1963 it has had a president of its own, elected mostly for fun. The first was a TV entertainer.',
      more: `Before it was Norwegian it was nobody’s: a republic of farmers with its own parliament, back in the Viking age. The people have not forgotten.

The modern republic began as a protest. The government in Stockholm wanted to join the county with its neighbour, and young people were moving away. So Jamtland declared a kind of independence, with a flag, an anthem and a big festival every summer. One president called the whole thing “51 per cent in jest and 49 per cent in earnest”.

Trøndelag has made its own map tidier. The county was cut in two in 1804 and put together again in 2018. No war was needed.`,
      source: 'https://en.wikipedia.org/wiki/Republic_of_Jamtland',
    },
  },
  sights: {
    stiklestad: {
      name: 'Stiklestad, where the king falls every July',
      icon: '🎭',
      fact: 'King [Olav](olav) fell in battle here in 1030. Now he does it again every summer, in an outdoor play first staged in 1954. Between 12,000 and 15,000 people come and sit on the slope. Everybody knows how it ends. They come all the same.',
      more: `The play is called “Spelet om Heilag Olav”, and there is a choir and an orchestra. It is less about swords than you might think. It is set at a farm in the last days before the battle, where the people must decide whom to believe: the old gods or the new one, the king or his enemies.

Famous actors play the leads. Around them are local people, on the stage, in the choir and behind the coffee pots: some 700 in all.

Norway now has a great many outdoor plays like it, in ruins, on beaches and by mines. This one is the oldest that is still going. Bring a cushion and something for the rain.`,
      source: 'https://snl.no/Spelet_om_Heilag_Olav',
    },
    salmon: {
      name: 'Where farmed salmon took off',
      icon: '🐟',
      fact: 'In 1970 the brothers Ove and Sivert Grøntvedt put young salmon in floating pens off the island of [Hitra](hitra). They built them with eight sides, so that the fish could swim round and round. It worked, and soon the whole coast was copying them.',
      more: `Others had tried before, in closed-off bays and ponds, but this was cheap and simple: wood, a net, and the sea to do the washing-up. The first fish were sold in autumn 1971.

If you have eaten salmon in Tokyo, Paris or Texas, there is a fair chance that it came from a pen like this one. Out here and on [Frøya](froya) next door, fish is what people do.

The pens have grown. Off Frøya floats a steel one 110 metres wide, with room for a million and a half fish. It stands in open sea, partly because the fjords are getting full. Farmed fish that escape are bad news for the wild ones, and people here argue about that too.`,
      source: 'https://ilaks.no/pionerene-ove-og-sivert-grontvedt/',
    },
    kjeung: {
      name: 'Kjeungskjær, a house in the sea',
      icon: '🚨',
      fact: 'This red lighthouse from 1880 covers almost the whole rock it stands on. The keeper lived inside with his family, on four floors, and sometimes with a teacher for the children. Try being late for school.',
      more: `Sailors call it “the red sailor”. It has eight sides, which only one other lighthouse in Norway has.

There was no garden, no neighbour, and in a storm no way in or out. The waves hit the wall of the living room. The last families moved out in the 1940s, and later the keepers took turns. Since 1987 the light has managed on its own.

Now a local boat club looks after it, and you can stay the night in one of 20 beds. The big coastal ships pass close by, and everybody on deck takes the same picture.`,
      source: 'https://snl.no/Kjeungskjær_fyr',
    },
    hell: {
      name: 'Hell, a railway station',
      icon: '😈',
      fact: 'You can buy a ticket to Hell, and one back. The old sign on the goods shed says “Gods-Expedition”, which is only old-fashioned Norwegian for freight. People come from all over the world to be photographed with it. In winter Hell freezes over.',
      more: `The name comes from an Old Norse word for a cave or an overhanging rock. Nobody here meant anything by it.

It can get down to minus 25 degrees, and the postcards make the most of it. In September there is a festival called Blues in Hell.

In 1990 Mona Grudt from this area won Miss Universe. She introduced herself as “the beauty queen from Hell”.

About 2,000 people live here. They have heard the joke. They will smile anyway.`,
      source: 'https://en.wikipedia.org/wiki/Hell,_Norway',
    },
    bola: {
      name: 'The Bøla reindeer',
      icon: '🦌',
      fact: 'More than 5,000 years ago somebody carved a reindeer into the rock here, in full size, with a line so sure that you would hire the artist today. A farmer found it in 1842. Next to it is one of the oldest pictures of a person on skis.',
      more: `The rock stands by a lake now. At that time it was a cape in the fjord, and the sea was 35 to 40 metres higher. The land has risen since, slowly, ever since the ice age took its weight off it.

There are about 30 figures here: a bear, an elk, a seabird. The skier was not noticed until recently, though he is nearly a metre and a half tall and has been standing there all the time.

Nobody knows what they were for. Hunting magic is one guess, a sign saying “this is our place” is another. Go in the evening. When the sun is low, the lines come out of the stone.`,
      source: 'https://en.wikipedia.org/wiki/Bølareinen',
    },
    golden: {
      name: 'The golden detour',
      icon: '🍎',
      fact: '“Den gyldne omvei” leaves the main road at Inderøy and comes back a little later. It takes eight minutes more than driving straight on. That is, unless you stop for the cheese, the beer, the aquavit, the apples and the art. People have lost whole days.',
      more: `More than 20 farms, workshops and inns run it together, and have done since 1998. You drive from yard to yard. Often it is the person who grew the thing who sells it.

Aquavit is the Nordic spirit that tastes of caraway seed. Eight or nine farmers here grow nearly all the caraway in Norway, so there is probably a bit of Inderøy in every glass.

The apples are said to come from the northernmost orchard in the world that makes a living from it. The [Trondheimsfjord](trondheimsfjord) keeps the winter mild and the summer nights are light. Barley, strawberries and people all seem to like that.

The sculptor Nils Aas was born here, and some of his work stands in the park.`,
      source: 'https://www.visitnorway.com/places-to-go/trondelag/innherred/the-golden-road',
    },
    thamshavn: {
      name: 'The Thamshavn railway',
      icon: '🚋',
      fact: 'Norway’s first electric railway, opened by King Haakon in 1908. It carried ore from the mine at Løkken down to the fjord. The ore trains stopped in 1974, but in summer you can still ride in the same wooden carriages, one of them made for the king.',
      more: `It is the oldest railway in the world that still runs on alternating current, the kind of electricity you have in your wall at home. In 1908 that was daring.

In the [Second World War](war) the mine sent its ore to Germany, whether it liked it or not. The railway ran on nothing but electricity, so the Norwegian resistance knew exactly where to hit it. In 1942 men trained in Britain blew up the transformer station, and later others went for the engines.

It is quieter now. The journey goes along the river Orkla, past salmon fishers and cows, and there is a carriage where you can have dinner.`,
      source: 'https://oi.no/en/thamshavn-railway',
    },
  },
  topics: {
    bart: {
      name: 'Trønderbart',
      when: 'A moustache',
      text: 'A “trønder” is a person from Trøndelag, and in the jokes of the rest of the country he has a big moustache and a leather waistcoat. Trondheim has even been nicknamed “Bartebyen”, the moustache town. Most people here do not have one. But they will not hear a word against it.',
      source: 'https://www.dmmh.no/en/all-you-need-as-a-student-at-dmmh/new-student/trondheim-as-a-student-city',
    },
    hitra: {
      name: 'Hitra',
      text: 'The largest island in Norway south of Lofoten, just outside the mouth of the Trondheimsfjord. Most people live along the shore.',
      source: 'https://en.wikipedia.org/wiki/Hitra_(island)',
      coords: [63.544, 8.756],
      across: 220,
    },
    froya: {
      name: 'Frøya',
      text: 'The island outside Hitra: rock, heather, bogs and lakes, and no forest of its own. Beyond it are a great many small islands, and then the open sea.',
      source: 'https://en.wikipedia.org/wiki/Fr%C3%B8ya_(island)',
      coords: [63.702, 8.64],
      across: 220,
    },
    fosen: {
      name: 'Fosen',
      text: 'The coast and the peninsula on the other side of the fjord from Trondheim. In Southern Sámi it is called Fovsa.',
      source: 'https://en.wikipedia.org/wiki/Fosen',
      coords: [63.85, 10.25],
      across: 260,
      area: true,
    },
    selbu: {
      name: 'Selbu',
      text: 'A village and a municipality south-east of Trondheim, with about 4,000 people. Most Norwegians have had it on their hands: the star on the mittens, selburose, is named after it.',
      source: 'https://en.wikipedia.org/wiki/Selbu_Municipality',
      coords: [63.198, 11.14],
      across: 180,
    },
  },
})
