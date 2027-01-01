import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Tromsø Harbour',
  kind: 'area',
  tagline: 'The old waterfront of Tromsø. For a hundred years, half the world went north from this quay. Most of them came back.',
  coords: [69.6528, 18.9643],
  pin: [-0.95, 2.6, 0.3],
  secrets: {
    latham: {
      name: 'The last flight',
      icon: '🛩️',
      difficulty: 'easy',
      clue: 'A flying boat is warming its engines. Somebody up north is waiting for help.',
      fact: 'On 18 June 1928 [Roald Amundsen](amundsen) and five others took off from Tromsø to look for the lost airship crew of [Umberto Nobile](nobile). They were never seen again. In late August a float from their plane was found at sea.',
      more: `The Latham 47 was a French flying boat, built partly of wood and lent by the French navy, with a French crew. With Amundsen came the Norwegian pilot Leif Dietrichson.

Amundsen and Nobile had flown over the North Pole together in 1926, and had quarrelled bitterly ever since. Amundsen went all the same. A few days later Nobile was picked up by a Swedish plane. He lived to be 93.

The float was found near Torsvåg, on the coast north of Tromsø. In 2009 a naval search with underwater robots looked for the wreck near Bear Island, halfway to Svalbard, and found nothing. The plane is still out there.`,
      source: 'https://en.wikipedia.org/wiki/Latham_47',
    },
    bentsen: {
      name: 'Just popping aboard',
      icon: '⛵',
      difficulty: 'medium',
      clue: 'A sailor on the quay has a quick question for the captain of the round ship.',
      fact: 'In July 1893 the sailor Bernt Bentsen went aboard the Fram in Tromsø at half past eight to have a word with [Fridtjof Nansen](nansen). At ten the ship sailed, with him on it. He meant to stay for a few weeks. He was home three years later.',
      more: `He had only signed on as far as the Yugor Strait, in Russia. But he liked the company, and they liked him. There was no free bunk, so he squeezed into a cabin that was already full. That worked, because one man was always on watch.

The Fram, “Forward”, was built round as a nut, so that the ice would lift her instead of crushing her. The plan was to freeze her in on purpose and drift across the Arctic Ocean. Nansen wrote that Bentsen was a cheerful and amusing comrade. On a ship that is stuck for three winters, that is a serious qualification.

In August 1896 the whole crew was united again right here, in Tromsø harbour. Everybody had survived.`,
      source: 'https://frammuseum.no/polarhistorie/polfarere/bernt-bentsen-1860-1899/',
    },
    taxi: {
      name: 'Taxi to Svalbard',
      icon: '🚕',
      difficulty: 'easy',
      clue: 'The driver has heard a lot of tall stories from the back seat. One day she decides to check.',
      fact: 'Wanny Woldstad drove a taxi in Tromsø in the 1920s, probably the first woman there to do so. Trappers on the back seat bragged about [Svalbard](svalbard). In 1932 one of them offered her a place, and she became the first woman to hunt there.',
      more: `“In two or three days I was converted from a taxi driver in Tromsø to a trapper on the way to Svalbard,” she wrote.

Some of the men doubted she could manage. She was 1.57 metres tall, and had won prizes for shooting. She spent five seasons in a hut at Hyttevika, in the far south of Svalbard, with the trapper Anders Sæterdal, and later brought her two sons as well.

It was hard and bloody work. Together they shot 77 polar bears, besides foxes and geese. In those days fur was how you paid the bills. Later she travelled around Norway giving talks, and wrote a book about it all. She called herself a fangstmann, a “trapping man”, and saw no reason to change the word.`,
      source: 'https://cruise-handbook.npolar.no/en/hornsund/wanny-woldstad.html',
    },
    king: {
      name: 'The polar bear king',
      icon: '🐻‍❄️',
      difficulty: 'medium',
      clue: 'Three lumps of snow out on the ice. Lumps of snow do not usually have noses.',
      fact: 'Henry Rudi from Tromsø was called “the polar bear king”. He shot 713 polar bears in about 40 years, and got a medal from the king of Norway. Times change: in 1973 the polar bear was protected. Today you admire it from a distance.',
      more: `Rudi, born in 1889, spent 25 winters or more in huts on Svalbard and Greenland. He was a hero in his day, and there is an exhibition about him in the Polar Museum.

Bears were hunted for their skins, and live cubs were sold to zoos and circuses all over the world. By the middle of the 1900s there were not many bears left. In 1973 five countries, on both sides of the Cold War, agreed to protect them: Norway, Canada, Denmark, the USA and the Soviet Union.

It helped. In 2004 there were around 2,650 bears between Svalbard and Russia. The greatest danger to them now is that the sea ice they live on is melting.`,
      source: 'https://en.wikipedia.org/wiki/Henry_Rudi',
    },
    hanssen: {
      name: 'Out of office',
      icon: '🛷',
      difficulty: 'medium',
      clue: 'The customs officer has a crate with a tail in it.',
      fact: 'Helmer Hanssen was a customs officer in Tromsø, but got leave from work to go on a trip with [Amundsen](amundsen). They went to the South Pole. He drove dogs, carried the main compass, and was one of the first five people to get there, in 1911.',
      more: `He had learned dog driving from the Inuit on an earlier voyage with Amundsen, through the [Northwest Passage](nwpassage). After the South Pole he went back to the customs service.

The five men could not be sure exactly where the pole was. So they skied back and forth around the spot in different directions, to be on the safe side. Later calculations suggest that Hanssen came closest of all: about 180 metres from the exact point.

When the statue of Amundsen was unveiled by the harbour in 1937, Hanssen was the man who did it.`,
      source: 'https://en.wikipedia.org/wiki/Helmer_Hanssen',
    },
    paris: {
      name: 'A town in its best hat',
      icon: '👒',
      difficulty: 'medium',
      clue: 'A pile of hatboxes, this far north? A traveller is about to be surprised.',
      fact: 'When Tromsø became a town in 1794, it had about 80 inhabitants. By 1900 there were about 7,000. Trade and hunting in the Arctic had made it a real town, and visitors from the south were surprised to find such elegant people so close to the ice.',
      more: `Hunters began to sail from here into the Arctic around 1820. By 1850 Tromsø had overtaken Hammerfest, farther north, as the main town for it. Ships also traded with the middle of Europe, and with Arkhangelsk in Russia.

The rest of a town followed. Tromsø got a bishop in 1804, a college for teachers in 1848 and a museum in 1872.

“God dag” means “good day”. At 69 degrees north you hold on to your hat while you say it.`,
      source: 'https://en.wikipedia.org/wiki/Troms%C3%B8_(city)',
    },
    mack: {
      name: 'Liquid bread',
      icon: '🍺',
      difficulty: 'medium',
      clue: 'The baker by the big copper pot has had an idea.',
      fact: 'Ludwig Mack was a baker’s son from Tromsø, and trained as a baker himself. In 1877 he founded a brewery. It uses much the same things: grain, water and yeast. The first beer went on sale on 17 May 1878, Norway’s national day. Good timing.',
      more: `His father had come from Braunschweig in Germany and opened a bakery here in the 1830s.

For many years Mack called itself the northernmost brewery in the world. In 2012 most of the brewing moved to a new plant about 70 kilometres away, but a small brewery is still at work in the old buildings in town. So is the beer hall, Ølhallen, which means exactly that.

It is still mostly owned by the family.`,
      source: 'https://snl.no/Ludwig_Mack',
    },
    height: {
      name: 'Smile, please, in two places',
      icon: '📸',
      difficulty: 'hidden',
      clue: 'After dark, two photographers on two hills are waiting for the telephone.',
      fact: 'How high are the northern lights? Take a photo from two places at the same second, and compare the angles. Two teams, one telephone: “Now!” That is how scientists learned that the lower edge is about 100 kilometres up.',
      more: `The method was perfected by Carl Størmer, a Norwegian mathematician. He photographed the lights from stations several kilometres apart, joined by a telephone line, and used the stars in the pictures to measure the angles. It is the same trick your two eyes use to judge a distance.

Tromsø got its own Northern Lights Observatory around 1930, paid for by American Rockefeller money. Its first director, Leiv Harang, moved in in 1928, before it had officially opened, and studied the lights from there until 1946. The observatory later became part of the university.`,
      source: 'https://hgss.copernicus.org/articles/7/53/2016/',
    },
  },
  sights: {
    library: {
      name: 'The library that kept the roof',
      icon: '📚',
      fact: 'This white roof stands on just four points, like a tablecloth pinched at the corners. From 1973 it covered a cinema. When the town needed a library, the walls and everything inside were torn out. The roof stayed, and got walls of glass. It opened in 2005.',
      more: `The architect of the cinema, Gunnar Bøgeberg Haugen, had looked at the thin concrete roofs of Félix Candela in Mexico. A sheet of concrete can be very thin if it is bent the right way, much as a crisp is stiffer than a flat piece of paper.

In the dark months the whole building glows like a lantern. In 2009 readers of a national newspaper and a magazine for writers voted it the best library in Norway.`,
      source: 'https://arkitekturguide.uit.no/items/show/847',
      at: [-6.2, -2.5, 2.1],
      size: [2.8, 2.8],
    },
    cinema: {
      name: 'Verdensteatret',
      icon: '🎞️',
      fact: '“The World Theatre” opened in June 1916, and is the oldest cinema in Norway that still shows films. Films were silent then, so a pianist or a whole orchestra played along. On the walls are painted scenes from old Norwegian folk songs.',
      more: `About 400 people came to the first show, a Swedish film called Madame de Thèbes. The town orchestra played the overture. The pit where the musicians sat is still there, under a lid.

The first film with sound came in 1931, and the musicians went home. The paintings are from 1921, by Sverre Mack, an artist from Tromsø.

Every January the town holds a film festival, in the darkest weeks of the year. Nobody has ever had to be told to come in out of the sunshine.`,
      source: 'https://arcticnorway.com/experience/culture-and-attractions/verdensteatret-in-tromso/',
      at: [0.65, -6.8, 1.9],
      size: [2.4, 2.4],
    },
    museum: {
      name: 'The Polar Museum',
      icon: '🏚️',
      fact: 'This red wharf from the first half of the 1800s was the customs warehouse. Goods waited here, locked up, until the duty was paid. In 1978, exactly 50 years after [Roald Amundsen](amundsen) disappeared, it opened as a museum about life in the ice.',
      more: `Duty is the tax on goods from abroad. Until somebody had paid it, the crates stayed under lock and key, and the men on the quay could only sniff at them.

Today the rooms tell about the people who went out from Tromsø: explorers, scientists, and trappers who spent the winter alone in tiny huts. Seals, walruses, foxes and bears were hunted for skin and fat, and the museum shows that as it was, traps and all. It was a hard living for the people, and far worse for the animals. By the middle of the 1900s there were hardly any walruses left around [Svalbard](svalbard). They have been protected there since 1952, and are slowly coming back.`,
      source: 'https://lokalhistoriewiki.no/wiki/Polarmuseet_i_Tromsø',
      at: [4.6, -4, 3.4],
      size: [2.6, 3.2],
    },
    polaria: {
      name: 'Polaria',
      icon: '🦭',
      fact: 'Did somebody knock over the dominoes? The building is meant to look like ice floes pushed up on land by the sea. Inside live bearded seals, a calm Arctic kind with a magnificent moustache. They are fed and trained every day, while visitors watch.',
      more: `Polaria opened in 1998. The training is not for show. It keeps the seals busy, and it means they come and hold still when the vet needs to look at a tooth.

The whiskers are tools. A bearded seal feels its way along the dark sea floor with them, looking for clams and crabs. When they dry, the tips curl up like the moustache of an old general.

In the wild, males sing under water in spring: long, falling, wobbling whistles that sound like something from outer space.`,
      source: 'https://en.wikipedia.org/wiki/Polaria',
      at: [-5.6, 10.9, 2.7],
      size: [3, 2.6],
    },
    polstjerna: {
      name: 'The ship in the glass house',
      icon: '🚢',
      fact: 'Polstjerna, “the Pole Star”, was built in 1949 to hunt seals in the ice. She sailed for 33 seasons, the last in 1981, and brought home close to 100,000 seals. Now she stands on dry land under glass, with everything on board as it was.',
      more: `Ships like this left Tromsø every spring. The skins became coats and boots, and the fat became oil. Many families along the coast lived on it.

Then people began to ask whether it was right. Pictures from the ice went round the world, fewer and fewer wanted to buy sealskin, and the trade shrank to almost nothing. Both sides of that argument are part of the story of this town.

A wooden ship for the ice must be thick and round, so that she slides up onto a floe and breaks it with her own weight. The barrel at the top of the mast is the crow’s nest. The man in it looked for a way through.`,
      source: 'https://en.wikipedia.org/wiki/MS_Polstjerna',
      at: [-0.9, 9, 2.9],
      size: [3.6, 2.4],
    },
    skansen: {
      name: 'Skansen',
      icon: '🏰',
      fact: 'This round mound, 50 metres across, is what is left of a small fortress, probably from around 1250. In 1789 the first customs officer moved in on top of it, and later came some of the oldest houses in town. Fewer spears, more paperwork.',
      more: `Around 1250 King Håkon Håkonsson had a church built in Tromsø, up at the far edge of his kingdom. The fortress was probably put up at about the same time, to guard it. There was a wall around the edge and a moat on the town side, which was filled in as late as the end of the 1800s. Nobody knows for certain: some think it is older.

The next time a fortress came to Tromsø, it floated. In the autumn of 1944 the German battleship [Tirpitz](tirpitz) was anchored just outside the town.`,
      source: 'https://lokalhistoriewiki.no/wiki/Skansen_(Troms%C3%B8)',
      at: [5.3, -8.1, 2],
      size: [4, 4],
    },
  },
  topics: {
    nobile: {
      name: 'Umberto Nobile',
      when: 'Airship builder, 1885–1978',
      text: 'An Italian engineer who designed airships. In 1926 he, Roald Amundsen and the American Lincoln Ellsworth flew over the North Pole. In May 1928 he came back with his own airship, the Italia, which crashed on the ice. The survivors lived for weeks in a red tent, with a small radio, while ships and planes from several countries searched for them.',
      source: 'https://svalbardmuseum.no/en/amundsens-and-nobiles-airship-voyages',
    },
    tirpitz: {
      name: 'Tirpitz',
      when: 'German battleship, sunk 1944',
      text: 'The largest battleship in Europe spent much of the Second World War hidden in Norwegian fjords. On 12 November 1944 British bombers sank it by the island of Håkøya, a few kilometres west of Tromsø. The ship rolled over in minutes, and around a thousand young sailors died. A simple memorial stone stands on the shore there.',
      source: 'https://en.wikipedia.org/wiki/German_battleship_Tirpitz',
      coords: [69.647, 18.808],
      across: 80,
    },
  },
})
