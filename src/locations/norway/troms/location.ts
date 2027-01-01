import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Troms',
  kind: 'area',
  tagline: 'Alps with their feet in the sea, golden birches in September, and three countries that meet in a lake.',
  coords: [69.12, 19.45],
  secrets: {
    schooner: {
      name: 'Still in service',
      icon: '⛵',
      difficulty: 'easy',
      clue: 'Off Harstad there is a ship with no hurry at all. She was already old when your grandparents were young.',
      fact: 'The Anna Rogde was launched in 1868 and carried cargo along this coast for more than a hundred years. When she was laid up in 1972, she was the last Norwegian sailing ship still working for a living.',
      more: `She was built in Namsos, further south. Isak Rogde bought her, named her Anna Rogde, and took the family to an island near Harstad. Three generations sailed her: along the coast, to Russia in the east and as far as Spain.

In 1990 people in Harstad bought her back and brought her home. Volunteers look after her now. She is believed to be the oldest schooner in the world that still sails.

She did get an engine, in 1919. Nobody is perfect.`,
      source: 'https://lokalhistoriewiki.no/wiki/Anna_Rogde_(1868)',
    },
    horse: {
      name: 'Everybody’s great-grandfather',
      icon: '🐴',
      difficulty: 'easy',
      clue: 'A small horse is grazing where the ferry leaves. He has a very large family.',
      fact: 'After the [Second World War](war) there were about twenty Lyngen horses left: some elderly mares and one stallion, Rimfakse. Every Lyngen horse alive today is descended from him.',
      more: `It is the smallest of Norway’s own horses, about 135 centimetres at the shoulder. It is strong and patient, and it was the farm’s tractor, bus and snowplough.

After the war came real tractors, and nobody missed the horses until they were nearly gone. A man called Christian Klefstad travelled all over the north to find mares that could still have foals.

It worked. There are a couple of thousand today, though the breed is still counted as endangered. It has two official names, Nordland horse and Lyngen horse, because two districts both wanted it. That argument is in very good health.`,
      source: 'https://en.wikipedia.org/wiki/Nordlandshest/Lyngshest',
    },
    griffin: {
      name: 'The golden griffin',
      icon: '🦁',
      difficulty: 'medium',
      clue: 'Half eagle, half lion, all gold. It guards an island north of Harstad, and gets stiff from standing still.',
      fact: 'The arms of Troms show a griffin, half eagle and half lion. It belonged to Bjarne Erlingsson, a powerful lord who lived on the island of Bjarkøy. We know it from his seal, pressed into wax in 1303.',
      more: `There are no lions in Troms and never have been. That did not stop anybody. In the Middle Ages a griffin was good taste all over Europe, and news of good taste reached the islands too.

In 1960 the county needed a coat of arms and took his. The island of Bjarkøy later wanted one as well, but its own griffin was taken. So Bjarkøy got half a griffin, the front half.`,
      source: 'https://en.wikipedia.org/wiki/Bjark%C3%B8y_Municipality',
    },
    halti: {
      name: 'The mountain that was nearly a present',
      icon: '🎁',
      difficulty: 'medium',
      clue: 'On a mountain by the Finnish border, somebody is busy with a very long ribbon.',
      fact: 'Finland’s highest point is on the side of a mountain, because the top is in Norway. When Finland turned 100 in 2017, thousands of Norwegians wanted to give it a nearby summit as a birthday present.',
      more: `The idea came from a retired map-maker. All it took was to move the border a short way, and the mayor of the municipality that would lose the summit was in favour. How often does somebody want to give land away?

In 2016 the prime minister wrote back. Norway’s constitution says that the kingdom cannot be divided or given away, not even a few steps of it. Finland would get something else.

Halti is 1,365 metres high on the Norwegian side. Finland’s highest point is a yellow border mark on the slope, at 1,324 metres. From there it is uphill to Norway.`,
      source: 'https://en.wikipedia.org/wiki/Halti',
    },
    riddu: {
      name: 'A small storm on the coast',
      icon: '🎶',
      difficulty: 'medium',
      clue: 'Tents, a stage and a barbecue in a green valley. It started with the barbecue.',
      fact: 'In 1991 some young people at a barbecue in Kåfjord asked why nobody talked about being [Sámi](sami). So they made a festival. Riddu Riđđu means “small storm on the coast”, and is now one of the big meetings of indigenous peoples in the world.',
      more: `By the sea, many families had stopped speaking Sámi. For generations they had been told, in school most of all, that it was something to be ashamed of. The young ones wanted to swap shame for pride, with a sound system.

Not everybody was pleased. When the first road signs with Sámi names went up around here, somebody shot at them.

The festival is held every July in Manndalen, a village of a few hundred people. Musicians come from Greenland, Canada, Siberia, New Zealand and wherever else people were there first. The barbecue is still going.`,
      source: 'https://riddu.no/en/about-riddu-riddu',
    },
    goats: {
      name: 'The goats and the hippies',
      icon: '🐐',
      difficulty: 'medium',
      clue: 'On a small island in the north the trees have no leaves below two metres. Someone is playing the guitar.',
      fact: 'Around 1970 only some 60 people were left on Karlsøya, and the authorities wanted them to move. Instead, young people from the cities arrived with long hair and big ideas. They bought goats, because goats were cheap.',
      more: `They started collectives and farms, against consumer society and for each other. It was harder than it looked in the books: the winter is long, and goats do not attend meetings. But the island filled up again, to about a hundred people.

At most there were seven goat farms. The goats ate everything they could reach, which for a goat on its hind legs is two metres. People still argue about that.

The last farm closed in 2014. Now elk have moved in, and they can reach higher. There has been a festival every summer since 1999, against a whole list of things and in favour of love.`,
      source: 'https://lokalhistoriewiki.no/wiki/Karls%C3%B8ya',
    },
    settlers: {
      name: 'The wrong accent',
      icon: '🗣️',
      difficulty: 'hidden',
      clue: 'In the valleys behind the mountains lives a family who did not learn to talk like that around here.',
      fact: 'In the valleys of Bardu and Målselv people speak like farmers from eastern Norway, a thousand kilometres south. Their families walked and sailed up here in the 1790s, and took the way they talk with them.',
      more: `It was crowded and poor in the mountain valleys of the south, and in 1789 came a terrible flood as well. Up here there was forest and good soil, and by the coast everybody looked at the sea and had their back to it. It was not empty, though: [Sámi](sami) families used these valleys with their reindeer.

The newcomers built log houses like the ones at home, and married each other. In Norwegian you can hear the difference at once, because the words have another melody.

More than two hundred years later you can still hear it, most of all among older people. An hour away, by the sea, they sing another tune.`,
      source: 'https://snl.no/dialekter_og_spr%C3%A5k_i_Troms',
    },
    bluelake: {
      name: 'Who coloured the lake?',
      icon: '💧',
      difficulty: 'hidden',
      clue: 'High in the Alps there is a lake in a colour that looks like a mistake. Watch the glacier behind it.',
      fact: 'Blåisvatnet, the Blue Ice Lake, is bright blue because of dust. The glacier above it grinds the rock to a powder as fine as flour. It floats in the water, and sends the blue part of the sunlight back.',
      more: `You can see the colour best on a sunny afternoon. The powder is so light that it takes ages to sink, and the glacier keeps making more.

A glacier is a very slow river. It drags stones along underneath, and they scrape the ground like sandpaper. There are about 140 glaciers on this peninsula, most of them small and all of them getting smaller.

You can walk to the lake in an hour or two. The water is just as cold as it looks.`,
      source: 'https://www.visit-lyngenfjord.com/activities/hiking/top-10-in-lyngen/blaisvatnet',
    },
  },
  sights: {
    lyngen: {
      name: 'The Lyngen Alps',
      icon: '🏔️',
      fact: 'A wall of peaks and 140 glaciers, straight up from the fjord. In 1898 Elizabeth Main came here with two Swiss guides and climbed one after another, many of them as the first human being ever. One she named after herself.',
      more: `She had weak lungs and first went to the Alps for the good air. She climbed them instead. A lady was supposed to wear a long skirt, so she wore it in the village, and changed as soon as nobody was looking.

She came back to northern Norway summer after summer, wrote a book about “the land of the midnight sun”, made some of the first films of life in the mountains, and in 1907 became the first president of the Ladies’ Alpine Club in London.

Elizabethtinden is still on the map. The highest peak here is Jiehkkevárri, 1,834 metres, with a cap of ice on top. In spring people come from all over the world to walk up with skis on, and ski down to the beach.`,
      source: 'https://www.lyngen.name/elizabethtinden/elizabethtinden.html',
    },
    trondenes: {
      name: 'Trondenes Church',
      icon: '⛪',
      fact: 'This church in Harstad was finished around 1435, and no medieval stone church in the world stands further north. The walls around it were built for defence. The pulpit has an hourglass, so that the sermon would end one day.',
      more: `The people here lived off dried cod. They sent it to Bergen, and from there it went to Europe. A good part of the money ended up in this church, together with three carved and painted altarpieces.

It seats about 300 people. That was a lot in a place where the neighbour lived one fjord away, and everybody came by boat.

Later the glass in the pulpit helped with the timing. It was meant for the minister. The congregation, however, kept a close eye on it.`,
      source: 'https://en.wikipedia.org/wiki/Trondenes_Church',
    },
    salmon: {
      name: 'Målselvfossen',
      icon: '🐟',
      fact: 'Radio listeners voted this Norway’s national waterfall in 2003. It is only 22 metres high, but 600 metres long and full of salmon. Since 1910 they have had stairs: a long fish ladder right beside the falls.',
      more: `A salmon hatches in the river, goes to sea for a few years, and comes back to the very same river to have young. It finds the way by smell. For the last bit it has to jump.

Many of them cannot get up the waterfall. The ladder is a row of small pools beside it, so that they can take one step at a time and rest in between. There is a window in the side, below the water, where you can look a salmon in the eye.

Norway has thousands of higher waterfalls. The listeners chose the one with the most going on.`,
      source: 'https://no.wikipedia.org/wiki/M%C3%A5lselvfossen',
    },
    airbase: {
      name: 'Bardufoss Air Station',
      icon: '✈️',
      fact: 'The first plane landed here in March 1938, and Norway has no older air station that is still in use. This is where air force pilots learn to fly. There is a hangar inside the mountain as well.',
      more: `Little training planes go round and round here, up, down and up again. The school moved in from Trondheim in 2003. Helicopters have been based here since 1964, mostly to help the army, which has its winter exercises in these valleys.

For years the hangar in the mountain was more or less a cave with a history. In 2024 the air force opened the doors again, for its newest fighter jets.

The same runway is used by ordinary people. There are planes to Oslo every day, with soldiers on their way home on leave, and grandmothers.`,
      source: 'https://en.wikipedia.org/wiki/Bardufoss_Air_Station',
    },
    cairn: {
      name: 'Three countries in a lake',
      icon: '🚩',
      fact: 'Norway, Sweden and Finland meet in this lake. The lump of concrete from 1926 marks the spot, ten metres from the shore. There is a walkway around it, so you can visit all three in half a minute.',
      more: `No passport is needed, but keep an eye on your watch. In Finland it is always one hour later. You can walk from two o’clock to three o’clock and back to two, as many times as you like.

From Norway or Finland it is a day’s walk, or a boat trip and three kilometres. From Sweden it is at least 70 kilometres through the wilderness, each way. The Swedes own a third of the stone and hardly ever see it.

The [Sámi](sami) were here before there were any borders. In their language the lake is called Golddajávri.`,
      source: 'https://en.wikipedia.org/wiki/Three-Country_Cairn',
    },
    mollis: {
      name: 'Mollisfossen',
      icon: '🛶',
      fact: 'The highest waterfall in northern Norway drops 269 metres, 140 of them straight down through the air. No road goes there. You come up the river Reisa in a long, narrow boat, and you will get wet.',
      more: `The boats are made for this river: long, light and flat, so that they can slip over the shallows. People here have always used them, for hay, for timber, for salmon and for visiting. In a valley with no road the river was the road.

The name is from Sámi and has to do with something big that thunders. Three peoples share this valley: Sámi, Norwegians, and Kven, whose families came over from Finland long ago.

Above the waterfall Reisa National Park goes on for days, without a shop.`,
      source: 'https://reisanasjonalpark.no/en/attractions/',
    },
  },
})
