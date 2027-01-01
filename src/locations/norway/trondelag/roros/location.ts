import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Røros',
  kind: 'city',
  tagline: 'A copper town built of wood, high up in the cold. The mines are quiet now, but the streets still look the part.',
  coords: [62.68, 11.32],
  was: ['norway/roros'],
  secrets: {
    find: {
      name: 'Struck by a hoof',
      icon: '🦌',
      difficulty: 'easy',
      clue: 'On a hill beyond the church, on the way to the mines, somebody with antlers is digging.',
      fact: 'The story goes that in 1644 the farmer Hans Aasen was out hunting reindeer when their hooves scraped away the moss and something shone. It was copper ore. The mines ran for 333 years. The reindeer never got a share.',
      more: `There are several versions of the tale. In one, Aasen shoots a buck and the rest of the herd kicks the moss loose as it runs. Nobody wrote it down at the time, so choose the one you like.

What is certain is that copper was worth a great deal. It became coins, kettles, cannons and, mixed with zinc, brass. The king gave the new company the right to use every forest, river and mineral within a huge circle around the mine. The [South Sámi](southsami) already herded reindeer on that land, long before anyone drew the circle.

The copper company went bankrupt in 1977.`,
      source: 'https://verdensarvenroros.no/en/roros-copper-works-introduction',
    },
    cow: {
      name: 'The farm behind the front door',
      icon: '🐄',
      difficulty: 'easy',
      clue: 'A very proper street. So who is mooing behind the green gate?',
      fact: 'Behind these neat street fronts lie whole farms: cowshed, stable and hayloft around a yard. A miner’s pay did not feed a family, so people kept animals in the middle of town until the 1970s.',
      more: `The men were away in the mines all week, so the women and children ran the farm. The fields lay outside town, and every bucket of manure had to go out and every load of hay had to come in.

The hay was so important that the mines closed for a month in summer. Everybody was out with a rake.`,
      source: 'https://verdensarvenroros.no/en/managing-the-farm',
    },
    spark: {
      name: 'Room for one more',
      icon: '🛷',
      difficulty: 'medium',
      clue: 'A chair on two long runners, parked in one of the two long streets. Its owner has shopping to do.',
      fact: 'The kicksled, or “spark”, is a chair on two long steel runners. You stand behind it, kick, and glide. Winter in Røros is long and the snow stays, so people use it to fetch the shopping. In many Norwegian towns you can rent one.',
      source: 'https://www.visitnorway.com/things-to-do/outdoor-activities/kicksledding',
    },
    pippi: {
      name: 'Snow for Pippi',
      icon: '👧',
      difficulty: 'medium',
      clue: 'A film camera points at a spotted horse. Where is the girl with the plaits?',
      fact: 'When [Pippi Longstocking](pippi) was filmed for television in 1968, the Swedish crew went to Norway for the snow. The winter scenes were shot in Røros, and one street is still called “Pippi Street” by some.',
      more: `The street is really called Sleggveien, and its small houses stand right below the black slag heaps. They were built for the poorest people in town, which is why they are so small, and so easy to like today.

Røros has played many parts since. Old wooden houses, no modern shop fronts and reliable snow: film-makers can hardly believe their luck.`,
      source: 'https://www.visitnorway.com/listings/slegghaugan/172943/',
    },
    milk: {
      name: 'It lets go when it wants to',
      icon: '🥣',
      difficulty: 'medium',
      clue: 'On the square, breakfast is putting up a fight.',
      fact: 'Tjukkmjølk, “thick milk”, is a sour milk so thick that it follows the spoon out of the bowl. It keeps for a long time, so miners took it with them to the mines. Only milk made in Røros may use the name “Tjukkmjølk fra Røros”.',
      more: `You start a new batch with a spoonful of the old one, so in a way the same milk has been going round for generations. An old way to begin from nothing was to use the leaves of butterwort, a small bog plant that eats insects.

Neighbours used to pass the starter from farm to farm. The dairy in Røros began to sell it in 1995. Try it with sugar and crumbled flatbread, and keep hold of the bowl.`,
      source: 'https://www.fondazioneslowfood.com/en/ark-of-taste-slow-food/roros-tjukkmjolk/',
    },
    dunes: {
      name: 'A desert, slightly chilled',
      icon: '🏜️',
      difficulty: 'hidden',
      clue: 'Yellow is an odd colour for a snowfield. Somebody has brought a parasol.',
      fact: 'Just outside town lies Kvitsanden, “the white sand”, which looks like a small desert, with real dunes. The sand came with the Ice Age. The forest that held it in place was cut down to feed the copper works, and the wind did the rest.',
      more: 'It rains far too much here for a true desert. But water runs straight through sand, and the wind keeps moving it, so plants struggle to take hold. Researchers have still called it Norway’s only inland desert, and a man-made one. Trees are slowly creeping back, and there is a nature trail to it. The camel is our own idea.',
      source: 'https://www.eurekalert.org/news-releases/636905',
    },
    cold: {
      name: 'Minus fifty point four',
      icon: '🥶',
      difficulty: 'medium',
      clue: 'After dark, take a walk past the big thermometer. Listen to your boots.',
      fact: 'On 13 January 1914 it was −50.4 °C in Røros. You can hear cold like that. In mild weather snow melts a little under your boot and stays quiet. Below about −10 °C the crystals break instead, and they squeak.',
      more: `Røros lies more than 600 metres above the sea, in a wide, flat bowl. Cold air is heavy. On still winter nights it runs down from the hills, settles over the town and stays there.

An ordinary mercury thermometer is no help on such a day: mercury itself freezes solid at about −39 °C.`,
      source: 'https://cimss.ssec.wisc.edu/wxwise/squeak.html',
    },
    painter: {
      name: 'Church, minus one bit',
      icon: '🎨',
      difficulty: 'hidden',
      clue: 'After dark, among the graves beside the church, a man in a hat has found something that spoils his picture.',
      fact: 'Harald Sohlberg moved to Røros in 1902 and painted the church at night, out here in the cold. The building has a small annexe for the priest. He felt the picture was calmer without it, so he left it out.',
      more: `The painting is simply called Night. Everything in it is still, and only a few windows are lit. He painted it on the spot, evening after evening.

He also painted the streets here, with crooked timber houses and deep snow. The pictures were much admired, and helped people to see that the shabby old mining town was worth looking after. His bust stands by the square, looking very serious about it.`,
      source: 'https://snl.no/Harald_Sohlberg',
    },
    writer: {
      name: 'The boy who wrote it down',
      icon: '🖋️',
      difficulty: 'hidden',
      clue: 'One lantern still burns by the miners’ huts at night. Someone small is awake.',
      fact: '[Johan Falkberget](falkberget) started work at the Røros mines when he was about seven, and stayed for twenty years. At night he wrote. His novels gave the miners names, tempers and dreams, and made him famous.',
      more: 'His best-loved heroine is An-Magritt, a poor and stubborn girl who hauls ore for the copper works in the 1600s. In 1969 she became a film, with Liv Ullmann in the part.',
      source: 'https://snl.no/Johan_Falkberget',
    },
  },
  sights: {
    church: {
      name: 'Bergstadens Ziir',
      icon: '⛪',
      fact: 'The name means “the ornament of the mining town”. The copper company paid for this church, finished in 1784. It has about 1,600 seats, and you sat by rank: the bosses in private boxes with curtains, everyone else on the benches.',
      more: `It cost 23,000 riksdaler, about what one miner would earn in 450 years. The rest of the town is low and made of wood, so nobody could miss who was in charge.

Look at the sign on the tower, above the clock: two crossed miner’s tools, and a circle with a cross under it. Today you may read that as “woman”. It is also the old sign for the planet Venus, and for copper.

The company’s prayers asked that workers might be content with their place in life.`,
      source: 'https://verdensarvenroros.no/en/the-church',
      at: [-1.6, -7.8, 5.5],
      size: [4.2, 4.2],
    },
    street: {
      name: 'The town that was built again',
      icon: '🏘️',
      fact: 'In 1678, during a war, Swedish soldiers burned Røros down. People rebuilt it. In 1679 the soldiers came back and burned it again. So people rebuilt it again. It has not had a great fire since, and today it is a [World Heritage Site](worldheritage).',
      more: `About 80 wooden houses stand round the old streets, and people still live in them. Many are log houses inside, with boards on the outside to keep out the wind.

The colours are part of the story. Red and ochre were cheap. White was dear, so it was for those who could afford to show off.

Relations with Sweden have improved a lot. Every February Swedes come driving into town with horses and sledges, and are met with cheers.`,
      source: 'https://verdensarvenroros.no/en/roros-mining-town',
      at: [-6.4, 1, 1.5],
      size: [3, 3],
    },
    mine: {
      name: 'Olav’s Mine',
      icon: '⛏️',
      fact: 'How do you break a mountain without explosives? With a bonfire. Miners stacked wood against the rock and burned it until the stone cracked, then prised it loose with iron bars. You can walk 500 metres into Olav’s Mine and look.',
      more: `The mines lay far from town. The men stayed out there all week, in cabins, and came home only for the weekend.

Olav’s Mine itself is a late one, from 1936, but the tour passes through a much older mine next to it. It is only a few degrees above zero down there all year, so bring a jumper in July.

Fifty metres below ground is a big chamber called the Miners’ Hall. Even concerts have been held there.`,
      source: 'https://www.visitnorway.com/listings/roros-museum-olavs-mine/190171/',
      at: [12.45, -9, 2.3],
      size: [2.6, 1.8],
    },
    smelter: {
      name: 'Smelthytta, the smelter',
      icon: '🔥',
      fact: 'Here ore was melted into copper. For every load of ore the furnaces ate about eleven loads of wood and charcoal. In all it took some 12 million cubic metres of trees. The black hills are what was left over.',
      more: `The first smelter stood here in 1646, by the river that drove its bellows. Work went on day and night. The forests went, and the leftovers stayed. They are called slag: tipped out glowing, set hard as black stone.

When the wood nearby was gone, the company built smaller smelters further out, where there were still trees.

The building has burned three times, in 1888, 1953 and 1975. It was put up again, and is now a museum.`,
      source: 'https://verdensarvenroros.no/en/forest-the-greatest-challenge',
      at: [9.3, -3.2, 2.4],
      size: [2.8, 2.2],
    },
    market: {
      name: 'Rørosmartnan, the winter fair',
      icon: '🐴',
      fact: 'Why hold a fair in February? Because then lakes and bogs are frozen, and make fine roads. Since 1854 people have come here in winter to trade. More than 80 horse sledges still arrive for the opening, some after nearly two weeks on the way.',
      more: `They come from valleys all around, and from Sweden. The drivers wear long fur coats, carry real goods and sleep at farms along the route. When they reach town, the horses are stabled in the old back yards, just as before.

About 70,000 visitors follow, to a municipality of fewer than 6,000 people. They eat, dance, buy woollen socks and drink coffee round the fires.

Until 1818 the copper company alone was allowed to trade here. You can guess how popular that was.`,
      source: 'https://rorosmartnan.no/english',
      at: [5, -5, 1.05],
      size: [1.5, 0.9],
    },
    elden: {
      name: 'The slag heaps and the play about the cold',
      icon: '🎭',
      fact: 'The black hills are waste from three centuries of melting copper. Every summer they turn into a theatre. “Elden”, the fire, is a musical about the winter when war came to the mountains. About one in ten people in Røros has a job in it.',
      more: `The story is a true one. In the winter of 1718–19 a Swedish army was on its way home from [an unlucky war](carolean) when a snowstorm caught it in the mountains north of here. Some 3,000 soldiers died.

It began as a concert among the heaps, and became a full play in 1994. Around 400 people take part, some of them professionals and most of them not. More than 12,000 come to watch, and they dress for it: a July evening at 630 metres can be quite educational.

For the rest of the year the heaps are free to climb. They are called Slegghaugan, and the view over the roofs is the best in town.`,
      source: 'https://scanmagazine.co.uk/inside-three-decades-of-elden-history-and-theatre-on-the-slag-heaps/',
      at: [14.4, 0.9, 2.7],
      size: [4.6, 5],
    },
    femund: {
      name: 'Fæmund II',
      icon: '🚢',
      fact: 'This ship has sailed the lake Femunden, near Røros, since 1905. She was built to tow timber and carry people, post and goods to farms without a road. In winter she waits for the ice to go. She has had practice.',
      more: `The lake lies 662 metres above the sea, close to the Swedish border, and is one of Norway’s largest. The owners had a smaller steamer already, and wanted a bigger one of iron. She came from Trondheim in pieces: by train to Røros, then 35 kilometres by horse and cart, and was riveted together on the shore.

The steam engine was replaced by a diesel in 1958. Today she takes walkers and canoeists into the wilderness every summer.`,
      source: 'https://no.wikipedia.org/wiki/F%C3%A6mund_II',
      at: [10.3, 8.4, 1.25],
      size: [2, 1.3],
    },
  },
  topics: {
    carolean: {
      name: 'The Swedish retreat',
      when: 'The winter of 1718–19',
      text: 'Sweden’s king Karl XII sent an army of about 10,000 men towards Trondheim while he attacked Norway in the south himself. He was shot, and the northern army turned round and walked home over the mountains, in January, in thin coats. The soldiers were called Caroleans, after the king: “Karl” is “Carolus” in Latin.',
      source: 'https://en.wikipedia.org/wiki/Carolean_Death_March',
    },
    falkberget: {
      name: 'Johan Falkberget',
      when: 'Miner and writer, 1879–1967',
      text: 'Born in a miner’s family in a valley near Røros. He worked at the mines until he was 27, then became a journalist, a novelist and later a member of parliament. His big novels, such as Christianus Sextus and Bread of Night, are set among the miners, smelters and ore drivers of the 1600s and 1700s. His farm, Ratvolden, is now a museum.',
      source: 'https://en.wikipedia.org/wiki/Johan_Falkberget',
    },
    southsami: {
      name: 'The South Sámi',
      when: 'At home here long before the mine',
      text: 'The [Sámi](sami) people of this region have a language of their own, South Sámi, which only a few hundred people speak. In it, Røros is called Rosse. They have long herded reindeer in these hills, and fought in court for the right to go on doing it. Since 2018 the municipality has had two official languages, and a South Sámi language and culture centre, Aajege, lies in the town.',
      source: 'https://snl.no/R%C3%B8ros',
    },
    pippi: {
      name: 'Pippi Longstocking',
      when: 'The strongest girl in the world',
      text: 'The heroine of the children’s books by the Swedish writer Astrid Lindgren, first published in 1945. Pippi is nine years old and lives alone with a monkey and a horse, which she can lift with her bare hands. She does as she likes and is kind to everybody except bullies. The books have been translated into some 80 languages.',
      source: 'https://en.wikipedia.org/wiki/Pippi_Longstocking',
    },
  },
})
