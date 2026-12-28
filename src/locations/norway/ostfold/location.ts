import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Østfold',
  kind: 'city',
  tagline: 'The south-east corner: warm rocks, golden fields, star-shaped forts, a canal in the forest, and Sweden just across the water.',
  coords: [59.4, 11.12],
  secrets: {
    steamer: {
      name: 'Engineer, aged fifteen',
      icon: '♨️',
      difficulty: 'medium',
      clue: 'On a lake in the forest near the Swedish border somebody is shovelling coal, and is not old enough to drive.',
      fact: 'The steamship Engebret Soot was launched in 1862 to tow timber on these lakes, and still sails here in summer. It is one of the oldest propeller steamers in the world that still runs. Some of those who learn to keep the engine going are only 15.',
      more: `It was the very first ship from the Nyland yard in Oslo, and is named after the man who built the canal. It carried people for a while, and then pulled logs for most of a century, with a few breaks.

In 1974 it was taken to Oslo. The people at Ørje wanted it back, and kept asking. In 1987 it came home by road, and in 1995, after years of repairs, it was back in the water.

It is looked after by a club of about 200 friends, who also train the next crew. You learn to feed the fire, oil everything that moves, and stay calm. No screen is involved.`,
      source: 'https://no.wikipedia.org/wiki/DS_%C2%ABEngebret_Soot%C2%BB',
    },
    whale: {
      name: 'The whale islands',
      icon: '🐋',
      difficulty: 'easy',
      clue: 'One of the islands in the south-west has a cabin, a flag, and trouble keeping still.',
      fact: 'The islands out here are called Hvaler, which means “whales”. Seen from a boat, their low, round, grey backs look like a pod resting at the surface.',
      more: `There are about 550 islands and rocks, and on a hazy day it is easy to see what the old sailors meant. Ice did the shaping: it lay here thousands of metres thick and ground everything smooth. When it melted, the land slowly rose out of the sea.

Some 4,500 people live here all year. In summer there are many times more, since Hvaler has several thousand holiday cabins.

Until 1971 you needed a boat. Now there are bridges, and a tunnel under the sea to the last big island, Kirkøy. It has a stone church from the Middle Ages, and a harbour where you buy prawns.`,
      source: 'https://en.wikipedia.org/wiki/Hvaler',
    },
    ferry: {
      name: 'Hello, beautiful',
      icon: '⛴️',
      difficulty: 'easy',
      clue: 'It costs nothing, takes about a minute, and has something nice to say to you.',
      fact: 'The city ferries in Fredrikstad are free, also for bicycles and dogs. Nearly all are named after local women, with a greeting in the local dialect in front: “Go’vakker”, something like “hello, beautiful”.',
      more: `It began with the first motor ferries around 1930. They were nicknamed Go’vakker Maren, after a character in a play from 1927. The city liked it so much that it kept going.

Sister Marcia was a nun and a midwife who worked at the maternity ward for nearly 40 years. She helped so many people into the world that the newspaper called her the midwife of all Fredrikstad. Grethe Sørensen grew up on the little island by the ferry quay, and was known for race walking, which was not considered ladylike.

A former mayor says that when the ferries became free, the number of passengers went from 360,000 a year to almost a million.`,
      source: 'https://www.fredrikstad.kommune.no/tjenester/vei-sykkel-ferge/informasjon-om-byfergene/',
    },
    vanilla: {
      name: 'Vanilla grows on spruces',
      icon: '🍦',
      difficulty: 'medium',
      clue: 'A lonely Christmas tree stands beside the factory in Sarpsborg. It has a sweet future.',
      fact: 'In Sarpsborg they make vanilla flavour out of spruce trees. The factory, Borregaard, takes it from lignin, the glue that holds wood together, and says it is the only one in the world to do so.',
      more: `Vanilla comes from an orchid that has to be pollinated by hand, so the real thing is expensive. But the molecule we taste, vanillin, can be made in other ways. Most of it now comes from oil. Here it has been made from Norwegian spruce since 1962.

The factory began by making pulp for paper. A tree is only partly paper, so what do you do with the rest? The answer here is fish feed, cement additives, alcohol, and the taste of ice cream.

In Norway you will meet vanilla in a [school bun](skolebrod). If you find it tastes faintly of forest, that is your imagination.`,
      source: 'https://www.borregaard.com/product-areas/biovanillin/',
    },
    radar: {
      name: 'The ship under the wheat',
      icon: '📡',
      difficulty: 'medium',
      clue: 'Somebody is mowing a field near Halden, but the grass is not getting any shorter.',
      fact: 'In 2018 archaeologists drove a radar across a field at Gjellestad. Half a metre under the soil lay the outline of a Viking ship, about 20 metres long. Farmers had been ploughing just above it for generations.',
      more: `The ship had once been buried under a mound, probably with a king or a queen in it. The mound was ploughed away long ago. The bigger one next door, Jellhaugen, was always there for everyone to see.

Fungus was eating what was left of the wood, so they had to hurry. In 2020 the first big excavation of a Viking ship in Norway in more than a hundred years began. Little of the hull was left, but the iron nails lay in their places, like a drawing of a ship. There was also a bead of amber, two axes, and bones of horses and cattle.

It is the second famous ship from here. The [Tune ship](tune) was dug out in 1867.`,
      source: 'https://en.wikipedia.org/wiki/Gjellestad_ship_burial',
    },
    raincoat: {
      name: 'The captain who was tired of being wet',
      icon: '🧥',
      difficulty: 'medium',
      clue: 'On the quay in Moss somebody has hung yellow coats out to dry. They are not for sale yet.',
      fact: 'The sea captain Helly Juell Hansen was tired of being wet. In 1877 he and his wife Margrethe began to soak linen in linseed oil in Moss, and sewed it into raincoats. The firm still carries his name: Helly Hansen.',
      more: `He had been at sea since he was a boy. In those days sailors smeared their clothes with oil on board and hoped for the best. The Hansens did it on land, properly, and let it dry in layers.

They won a diploma at the world exhibition in Paris the year after, and sold about 10,000 pieces in the first five years.

The firm stayed in Moss for more than 130 years. It also gave the world a furry pile jacket to wear under the raincoat. Swedish lumberjacks were among the first to love it.`,
      source: 'https://en.wikipedia.org/wiki/Helly_Hansen',
    },
    treaty: {
      name: 'Signed by neither king',
      icon: '✒️',
      difficulty: 'hidden',
      clue: 'A long yellow house north in Moss. Two proud gentlemen are expected, and they are not on speaking terms.',
      fact: 'In 1814 Sweden and Norway made peace in this house in Moss. The Swedes did not accept the king the Norwegians had chosen, so the paper leaves him out. Norway got a [union with Sweden](union), but kept its new constitution.',
      more: `Sweden had been promised Norway as a reward for fighting Napoleon. The Norwegians had other plans. They wrote a constitution, chose the prince [Christian Frederik](christian) as king, and got a war with Sweden. It lasted less than three weeks.

So the agreement was made between the Swedish crown prince and “the Norwegian government”. It was signed here on 14 August, and by the Swedes in Fredrikstad the day after.

It was Norway’s last war with Sweden. The house belonged to the ironworks in Moss, which made cannons.`,
      source: 'https://en.wikipedia.org/wiki/Convention_of_Moss',
    },
    traveller: {
      name: 'The youngest explorer',
      icon: '🍼',
      difficulty: 'medium',
      clue: 'A white house on the south bank of the Glomma. The smallest person in the garden is already packed.',
      fact: 'The polar explorer [Roald Amundsen](amundsen) was born in this house by the Glomma in 1872. He set out on his first journey at the age of three months, when the family moved to what is now Oslo.',
      more: `His father owned ships together with his brothers, and Roald was the youngest of four boys. The family kept the house, and came back in the holidays.

Thirty-nine years later he reached the South Pole, the first person to do so, with sledges and dogs.

The house is called Tomta and is a small museum. Outside stands a monument that was unveiled in December 1928. He had disappeared in the Arctic that summer, on his way to help somebody else.`,
      source: 'https://lokalhistoriewiki.no/wiki/Roald_Amundsen_(1872%E2%80%931928)',
    },
    reactor: {
      name: 'Atoms for the newspaper',
      icon: '⚛️',
      difficulty: 'hidden',
      clue: 'Behind the paper mill in Halden there is a hill with a very thick door.',
      fact: 'For 60 years there was a nuclear reactor inside a hill in the town of Halden, with a paper mill as its neighbour. It made no electricity. The spare heat went next door as steam, and helped to make paper.',
      more: `It was built for research, not for power. From 1958 scientists from many countries came to see how fuel and metal behave in a reactor over a long time. The hall lies about 100 metres inside the rock.

It was shut down for good in 2018. Not everything about it is a happy story: it later came out that some test results had been made up.

Now it has to be taken apart, which costs far more than it did to build. The most radioactive waste has to be kept safe for over 100,000 years, and Norway is still working out where.`,
      source: 'https://en.wikipedia.org/wiki/Halden_Reactor',
    },
    block: {
      name: 'One stone, 121 people',
      icon: '🪨',
      difficulty: 'medium',
      clue: 'In a quarry by the border fjord lies a stone that looks like all the others, except for the size.',
      fact: 'The Monolith, the 17-metre column of bodies in Oslo’s sculpture park, was once a plain block in a quarry by the Iddefjord. It weighed about 280 tonnes when it was cut loose in 1922, and went to Oslo by barge.',
      more: `The granite here is grey, even and fine-grained, and it splits neatly in three directions. That makes it a stonecutter’s favourite. Much of [Gustav Vigeland](vigeland)’s park is made of it, and so are kerbs and cobbles in many towns.

Moving the block took patience. It did not reach the park until the late 1920s, and it was raised in 1928. Three men then carved 121 people out of it, which took them until 1943.

Østfold has chosen this granite as its official county stone. In Norway every county has one.`,
      source: 'https://no.wikipedia.org/wiki/Monolitten',
    },
  },
  sights: {
    canal: {
      name: 'The locks at Ørje',
      icon: '🛶',
      fact: 'At Ørje, a few kilometres from Sweden, boats climb ten metres in three steps. The locks were built around 1860 to get timber down to the sawmills in Halden. The gates are still opened by hand. Now it is mostly canoes that ask.',
      more: `The Halden Canal is about 75 kilometres long, but most of it was there already: long, narrow lakes in the forest, one after the other. Only the waterfalls between them were in the way.

A man called Engebret Soot worked out how to get past. He built his first canal in the 1840s, further north, and then started on this one. He died in 1859, the year before the locks here were ready.

Further south, at Brekke, four locks in a row lift a boat 26.6 metres. That is higher than any other flight of locks in Northern Europe.

The last logs went through in the early 1980s. Since then it has been very quiet here, which is what people come for: a tent, a canoe, and nobody in a hurry.`,
      source: 'https://en.wikipedia.org/wiki/Halden_Canal',
      at: [16.9, -12.1, 2.6],
      size: [1.6, 2.8],
    },
    oldtown: {
      name: 'The Old Town of Fredrikstad',
      icon: '⭐',
      fact: 'A small town inside a star. The walls and moats are from the 1660s, when Sweden was the enemy. A star has no safe side: whichever wall you walk up to, somebody on the next point can see you.',
      more: `Swedish soldiers had burned the town of Sarpsborg in 1567. King Frederik II let the people build a new one closer to the sea, and gave it his name.

The walls were attacked only once, in 1814. They held for a day.

After that the town was too poor to pull them down, and the trains and factories came on the other side of the river. That is why it is still here: one of the best kept fortress towns in Northern Europe. The army stayed until 2002. Now there are workshops, cafés and about as many cobbles as you can take. The big, busy Fredrikstad is across the water.`,
      source: 'https://en.wikipedia.org/wiki/Fredrikstad_Fortress',
      at: [-3.8, 1.8, 1.4],
      size: [4.2, 4.6],
    },
    fortress: {
      name: 'Fredriksten and the town that burned itself',
      icon: '🔥',
      fact: 'The fortress above Halden was besieged many times, but never taken by force. In July 1716, with the Swedish army in the streets, the people of Halden set fire to their own houses. The soldiers had to leave.',
      more: `Without houses there was no shelter, no food, and nothing to hide behind when the fortress began to shoot. They are said to have done the same in 1659.

It is one of the few towns in the national anthem, though most Norwegians only sing the first and the last verses and never get there. The line says that we would rather burn our land than let it fall: “just remember what happened down in Fredrikshald”. That was the name of Halden then.

In our century the fortress was besieged by people with picnic baskets. For 16 summers a television show filled it with thousands of people singing along to old hits.`,
      source: 'https://en.wikipedia.org/wiki/Fredriksten_Fortress',
      at: [19.3, 11.7, 4],
      size: [3.2, 3],
    },
    falls: {
      name: 'Sarpsfossen',
      icon: '🌊',
      fact: 'Norway’s longest river, the [Glomma](glomma), takes its last jump here. The fall is only about 20 metres high, but on an average day it could fill an Olympic swimming pool in under five seconds.',
      more: `By the amount of water it is often called the second largest waterfall in Europe, after the Rhine Falls. Three power stations now drink most of it. Come in May or June, when the snow in the mountains melts and there is more than they can swallow.

The river has a temper. On a February night in 1702 the bank slid out, and the manor of Borregaard went into the falls. Fourteen people died, and about 200 animals. A midwife who was called to the house had seen the ground crack, and could warn a few.

[King Olav](olav) founded a town here in 1016. One explanation of the name Sarp is “the one that swallows”.`,
      source: 'https://en.wikipedia.org/wiki/Sarpsfossen',
      at: [5.75, -8.3, 1.9],
      size: [2.6, 2],
    },
    carvings: {
      name: 'Ships of the Bronze Age',
      icon: '☀️',
      fact: 'About 3,000 years ago people carved ships, wheels and dancing figures into the rocks here. There are more Bronze Age carvings in Østfold than anywhere else in Norway. Many think they tell how the sun travels.',
      more: `The strokes on the ships are the crew. The wheels may be the sun, or wagons, or both. Some believe that ships carried the sun across the sky by day and back through the underworld by night. Nobody left a note.

This field, at Solberg, has about a hundred figures. When they were made the sea stood higher and the shore was close by, so real ships would have passed. The bronze itself came from far away, by boat.

The red colour is new. It is painted on so that you can see them. The road between Fredrikstad and Skjeberg is called Oldtidsveien, “the road of ancient times”, and is lined with carvings, graves and stone circles.`,
      source: 'https://no.wikipedia.org/wiki/Helleristningene_i_%C3%98stfold',
      at: [6, 1.5, 1.6],
      size: [3, 2],
    },
    hvaler: {
      name: 'A national park under water',
      icon: '🪸',
      fact: 'Ytre Hvaler became Norway’s first marine national park in 2009. Only 4 per cent of it is land. Below the surface, in the cold and dark, grow coral reefs, one of them the largest known of its kind so close to the shore.',
      more: `Corals are not only for the tropics. This kind needs no sunlight. It catches its food from the current and may grow as little as a millimetre a year, so a reef taller than you is older than most countries. Fish hide in it, and trawls can crush it in minutes. That is why it is protected.

The Swedish side has a national park as well, opened at the same time. The fish have not noticed the border.

On land the park is bare rock, heather and wind-bent pines. Take off your shoes: the rocks are smooth and stay warm in the evening. Piles of stones, called cairns, once showed sailors the way.`,
      source: 'https://en.wikipedia.org/wiki/Ytre_Hvaler_National_Park',
      at: [-2.4, 21.4, 0.9],
      size: [2.6, 2.2],
    },
    svinesund: {
      name: 'The bridges at Svinesund',
      icon: '⚡',
      fact: 'The old bridge to Sweden was almost finished in 1942 when it blew up. Neutral Sweden had filled it with explosives in case the Germans in Norway came across. Most say that lightning set them off.',
      more: `Others suspect sabotage. Nobody was ever sure. After the war the bridge was repaired, and on 15 June 1946 King Haakon and the Swedish crown prince opened it.

People had wanted a bridge for a long time, but Halden had been against it. The town lived from ships, and was afraid they would not get under. In the end it was built more than 50 metres above the water.

The tall new bridge beside it is from 2005, and carries the motorway between Oslo and Gothenburg. The border runs along the middle of the fjord. On one side is the European Union, on the other is Norway, which has said no to it twice.`,
      source: 'https://no.wikipedia.org/wiki/Gamle_Svinesundsbrua',
      at: [13.2, 12.2, 1.9],
      size: [1.4, 5],
    },
  },
  topics: {
    glomma: {
      name: 'The Glomma',
      when: 'Norway’s longest river, over 600 km',
      text: 'It begins in the mountains near Røros and runs south through half the country before it meets the sea at Fredrikstad. For centuries it was a conveyor belt: farmers inland felled trees in winter, and in spring the logs floated down to the sawmills here. The timber was shipped all over Europe, and Fredrikstad was nicknamed the plank town.',
      source: 'https://en.wikipedia.org/wiki/Glomma',
    },
    skolebrod: {
      name: 'Skolebrød',
      when: '“School bread”, for all ages',
      text: 'A sweet bun with cardamom in the dough, a yellow pool of vanilla custard in the middle, and icing with coconut around it. The name comes from the days when it was put in the school lunch box as a treat. You will find it in every bakery and most petrol stations.',
      source: 'https://en.wikipedia.org/wiki/Skolebr%C3%B8d',
    },
    tune: {
      name: 'The Tune ship',
      when: 'Built about 900, found in 1867',
      text: 'The first of Norway’s big Viking ships to be dug out and studied. It lay in a burial mound on Rolvsøy, an island in the river between Fredrikstad and Sarpsborg. Only the bottom of the ship is left. It belongs to the same museum in Oslo as the more famous Oseberg and Gokstad ships.',
      source: 'https://en.wikipedia.org/wiki/Tune_ship',
    },
    christian: {
      name: 'Christian Frederik',
      when: 'King of Norway for five months, 1786–1848',
      text: 'A Danish prince who was sent to govern Norway in 1813. When the country was given to Sweden he helped the Norwegians to write a constitution, and they elected him king on 17 May 1814. In October he had to give up the crown and sail home. He got another one in the end: from 1839 he was king of Denmark, as Christian VIII.',
      source: 'https://en.wikipedia.org/wiki/Christian_VIII_of_Denmark',
    },
  },
})
