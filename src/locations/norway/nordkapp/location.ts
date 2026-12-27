import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Nordkapp & Alta',
  kind: 'city',
  tagline: 'The coast at the top of Europe: a cliff, three small towns, and a great many reindeer with plans of their own.',
  // Alta. The cape itself already stands on the map of Norway.
  coords: [69.97, 23.27],
  secrets: {
    bamse: {
      name: 'The dog with a bus pass',
      icon: '🐶',
      difficulty: 'easy',
      clue: 'On the quay in Honningsvåg, two sailors disagree. The biggest member of the crew will not have it.',
      fact: 'Bamse, a St Bernard from Honningsvåg, was an official crew member on a Norwegian warship in the Second World War. If sailors started a fight, he put his paws on their shoulders until they calmed down.',
      more: `The ship was a minesweeper called Thorodd, and the captain’s family dog simply came along. During the war she worked from Dundee and Montrose in Scotland. Bamse stood on the gun deck in battle, in a steel helmet made for him.

In the evening he took the bus into Dundee by himself, with the pass on his collar, and walked into a bar to fetch the crew home. He also pulled a man out of the sea.

Bamse died in Montrose in 1944 and was buried with military honours. Today he stands in bronze in both towns. The one in Scotland looks towards Honningsvåg, and the one in Honningsvåg looks back.`,
      source: 'https://en.wikipedia.org/wiki/Bamse_(St._Bernard)',
    },
    fence: {
      name: 'Tiptoe',
      icon: '🦌',
      difficulty: 'easy',
      clue: 'Hammerfest has a fence against reindeer. One of them is studying the gap in the road.',
      fact: 'Reindeer love summer in Hammerfest: green lawns, tasty flowers. So the town put about 20 kilometres of fence around itself, with grates across the roads. Some of the reindeer still find a way in.',
      more: `They have come to this island for the summer grass for far longer than there has been a town on it. For the Sámi families who own them, this is summer pasture. The town and the herders have argued about the fence for years.

Today the reindeer stroll down the main street, sleep in the shade and eat what people have planted. Visitors take pictures, and gardeners take a broom. The grates have even been given an electric current, and some still get across. The harder part is persuading them to leave: now the fence keeps them in.`,
      source: 'https://arcticanthropology.org/2025/07/28/the-fence-that-doesnt-hold-reindeer-urbanisation-and-everyday-tensions-in-hammerfest/',
    },
    bears: {
      name: 'Sorry, Mr Presley',
      icon: '🐻‍❄️',
      difficulty: 'medium',
      clue: 'By the harbour in Hammerfest a white bear guards a door. Somebody in a white suit would like to come in.',
      fact: 'The Royal and Ancient Polar Bear Society in Hammerfest has more than 250,000 members, and you can only join by turning up in person. It is said that Elvis Presley wrote to ask in 1973, and was told no.',
      more: `The name is a joke. The society is neither royal nor ancient: two local businessmen started it in 1963, to get travellers to stop and to remember the town’s past as a harbour for hunters in the Arctic.

New members get a certificate signed by the mayor and a small silver pin with a polar bear. As nobody can order one, the pin is proof that you really came all the way.

There are no polar bears here, except the stuffed ones and the one on the town’s coat of arms.`,
      source: 'https://www.lonelyplanet.com/points-of-interest/royal-ancient-polar-bear-society/1026519',
    },
    arc: {
      name: 'How big is the Earth?',
      icon: '📐',
      difficulty: 'medium',
      clue: 'A stone column with a small globe on top, across the bay from Hammerfest. A very long line starts here.',
      fact: 'From this spot to the Black Sea, scientists once measured a chain of triangles 2,820 kilometres long. It took from 1816 to 1855, and showed how large the Earth is and how much it is flattened at the poles.',
      more: `Friedrich Georg Wilhelm von Struve, an astronomer, led the work, together with a Russian general and with helpers in Norway and Sweden. You measure one short line very exactly. After that you need only angles: from hill to hill, 258 big triangles in a row.

His figure for the radius of the Earth at the equator was about 220 metres off. Satellites checked it in our time.

The chain ran through three countries then. With today’s borders it is ten, from Norway to Ukraine, and they share it as one World Heritage Site. The column stands at Fuglenes, at the northern end.`,
      source: 'https://en.wikipedia.org/wiki/Struve_Geodetic_Arc',
    },
    swim: {
      name: 'Bus there, swim home',
      icon: '🏊',
      difficulty: 'medium',
      clue: 'Look at the narrow strait south of the North Cape’s island. The commuters are gathering on the beach.',
      fact: 'Thousands of reindeer spend the summer on Magerøya, the island of the North Cape. In spring they are now driven there by lorry. In autumn they swim back, across the narrowest part of the strait.',
      more: `[Sámi](sami) families from around Karasjok have moved their herds to this coast for hundreds of years. In spring the cows are carrying calves and the water is icy, so they get a lift. In autumn the calves are big enough, and everybody swims. It is more than a kilometre.

Reindeer are good at it. Every hair in their coat is hollow and full of air, so they float like a cork.

People take the tunnel. It opened in 1999, and goes 212 metres below the sea. Then again, they have never had to queue for the water.`,
      source: 'https://lokalhistoriewiki.no/wiki/Reinflyttinga_til_Mager%C3%B8ya',
    },
    king: {
      name: 'A king with a chisel',
      icon: '🪨',
      difficulty: 'hidden',
      clue: 'On the North Cape plateau, away from the crowd, a stone has been signed.',
      fact: 'In 1907 King Chulalongkorn of Siam, today’s Thailand, travelled all the way to the North Cape. He was carried up the cliff. His initials and the year were cut into a stone, and the stone is still here.',
      more: `Chulalongkorn, also called Rama V, is one of the best loved kings Thailand has had. He ended slavery, built railways and schools, and kept his country free while its neighbours became colonies. He also liked to travel, and wrote long letters home about what he saw.

The stone was found again when people were building on the plateau in the 1950s. Many Thai travellers come here to see it, and there is a small Thai museum inside the North Cape Hall. It may be the least expected museum in the Arctic.`,
      source: 'https://lokalhistoriewiki.no/wiki/Chulalongkorn',
    },
    haldde: {
      name: 'The highest cow in Finnmark',
      icon: '🐄',
      difficulty: 'hidden',
      clue: 'There is a small stone castle on the highest peak west of Alta. Somebody is on the way up with the milk.',
      fact: 'The world’s first permanent northern lights observatory was built on this mountain top in 1899, 900 metres up. Later, scientists’ families lived here all year. Three children were born at the top, and a cow was brought up to give them milk.',
      more: `Kristian Birkeland wanted to know what the northern lights are made of, and to get close to them he spent a winter on this summit. Storms of 50 metres a second were common up here. Some reached more than 70, well above hurricane force.

From 1912 a few families lived here together, with passages under the ground between the houses. They also warned the fishermen on the coast when a storm was on its way.

The work moved to Tromsø in the 1920s, and in 1944 German soldiers burned the buildings. They have been repaired. It is a nine-kilometre walk from the fjord.`,
      source: 'https://hgss.copernicus.org/articles/12/1/2021/',
    },
    sled: {
      name: 'Fourteen engines',
      icon: '🛷',
      difficulty: 'easy',
      clue: 'It is loud in the snow south of Alta. Everybody there would like to leave now, please.',
      fact: 'Finnmarksløpet, the longest dog sled race in Europe, starts and ends in Alta every March. Teams of up to 14 dogs run to Kirkenes, almost at the Russian border, and back again: more than 1,000 kilometres.',
      more: `The race began in 1981 with three teams. Now most of the town comes to the start, and many follow the dots on the map all night, because every sled carries a tracker.

The person on the sled is called a musher. The dogs wear little socks to protect their paws, and vets look them over at the checkpoints. A dog that is tired gets a ride on the sled and then a rest. The musher sleeps last, if at all.

The dogs know very well what the start means. They howl, bounce and pull. Then the rope is let go, and it is suddenly silent.`,
      source: 'https://en.wikipedia.org/wiki/Finnmarksl%C3%B8pet',
    },
    copper: {
      name: 'Tennis, anyone?',
      icon: '🎾',
      difficulty: 'medium',
      clue: 'An English church, an English chimney and an English garden, at the bottom of an Arctic fjord.',
      fact: 'In 1826 an English company opened a copper mine in Kåfjord, near Alta. By 1840 it had 651 workers and was the biggest works in Norway. Specialists came from Cornwall, and the manager had a tennis court.',
      more: `There were Norwegians, Sámi, Swedes, [Kvens](kvens) and Cornish people in the village, which had a shop, a school and a doctor. Beside the tennis court there was a bowling alley. In winter the sorting of the ore stopped: it was too dark to tell the stones apart, even at midday.

The church from 1837 is in the English style. The mine closed for good in 1909, and in 1944 German soldiers burned the village. Only the church was left standing.

It is quiet now, but you can still walk among the walls and the heaps of stone.`,
      source: 'https://www.cousinjacksworld.com/destinations/cornish-alten/',
    },
  },
  sights: {
    cape: {
      name: 'The North Cape plateau',
      icon: '🥂',
      fact: 'Tourists came here long before there was a road. Until 1956 you arrived by ship, were rowed ashore in the bay Hornvika, and climbed about 300 metres up a steep path. In long skirts, if that was the fashion.',
      more: `An English ship gave the cape its name in 1553. She was looking for a way to China north of Russia, and did not find it. King Oscar II climbed up in 1873, and after that everybody wanted to. Thomas Cook, the travel agent, sent his first group in 1875.

Now there is a road, and a hall dug down into the rock. By the cliff stands Children of the Earth: seven big round pictures, made from what seven children from seven countries drew when they visited in 1988.

In winter you cannot simply drive here. A few times a day a snowplough sets off, and the buses and cars follow it in a line. If the wind is too strong, nobody goes.`,
      source: 'https://en.wikipedia.org/wiki/North_Cape_(Norway)',
      at: [6.5, -12.2, 2.5],
      size: [2.2, 1.9],
    },
    honningsvag: {
      name: 'Honningsvåg',
      icon: '🍞',
      fact: 'When people came home to Honningsvåg in 1945, only the white church stood. The [town had been burned](burned). So they lived in the church, cooked in it and baked their bread in it, until there were houses again.',
      more: `Nobody knows for certain why the church was spared. It was built in 1885. By Christmas 1945 there were barracks to live in, and the church could be a church again.

The colourful houses you see were built after the war. The cafés by the harbour serve [boknafisk](boknafisk), with [cloudberries](cloudberries) afterwards if you are lucky. Fishing is still the reason why the town is here. In summer cruise ships tie up at the quay, many of them longer than the main street, and the passengers get on a bus to the North Cape.`,
      source: 'https://kirken.no/nb-NO/fellesrad/nordkapp/visit-honningsvag-church',
      at: [8.5, -8.75, 1.5],
      size: [2.4, 1],
    },
    hammerfest: {
      name: 'Hammerfest',
      icon: '💡',
      fact: 'The sun does not rise here for two months in winter. In 1891 Hammerfest became the first town in Northern Europe with electric street lights: 18 lamps, run by the water of a small stream.',
      more: `The town got its charter in 1789, and calls itself the northernmost town in the world. Others say the same. It depends on what you call a town.

It has had to begin again more often than most. British warships plundered it in 1809. A fire took much of it in 1890, just as the power station was being built. In the winter of 1944 to 1945 it was [burned to the ground](burned). Only a small chapel in the graveyard was left.

The new church, from 1961, is as steep as the racks people here dry fish on.`,
      source: 'https://en.wikipedia.org/wiki/Hammerfest_(town)',
      at: [-3.6, -5, 1.3],
      size: [1.7, 1.5],
    },
    melkoya: {
      name: 'Melkøya',
      icon: '🔥',
      fact: 'Under the Barents Sea lies a gas field called Snøhvit, “Snow White”. You cannot see it: everything is on the sea bed. The gas comes through a pipe 143 kilometres long to this island, and leaves by ship.',
      more: `A pipe to Europe would have been too long. So the gas is cooled to about 160 degrees below zero. Then it turns into a liquid that takes up only a six-hundredth of the space, and fits in a ship.

The plant opened in 2007 and gave Hammerfest new schools, a new culture house and a lot of young families. It also gave the country an argument that is still going on, about gas, climate and reindeer land.

Melkøya means “the milk island”. The big flame is a safety valve. It burns when the plant has gas it cannot use.`,
      source: 'https://www.equinor.com/energy/snohvit',
      at: [-7.4, -6.9, 1.7],
      size: [1.7, 1.5],
    },
    cathedral: {
      name: 'The Northern Lights Cathedral',
      icon: '⛪',
      fact: 'Alta’s church is a ribbon of titanium that winds itself 47 metres up towards the sky, like the northern lights over it. It opened in 2013. By night the metal picks up whatever colours are going on above.',
      more: `Alta is one of the best places to see the northern lights: far north, but with drier and clearer air than most of the coast. That is why the first scientists who studied them came here.

It is the biggest town in Finnmark, and yet it has three centres instead of one. They grew as separate villages, and people still live spread out among the pines. So when the town wanted a church everybody could see, it held a competition, in 2001.

Inside, daylight falls through tall, narrow slits, and a bronze Christ more than four metres tall stands looking up.`,
      source: 'https://www.designboom.com/architecture/schmidt-hammer-lassen-architects-cathedral-of-the-northern-light-inaugurated/',
      at: [0.2, 9.9, 2.5],
      size: [1.6, 1.6],
    },
    carvings: {
      name: 'The rock carvings of Alta',
      icon: '🐻',
      fact: 'People carved thousands of pictures into the rocks by this fjord, from about 7,000 to 2,000 years ago: reindeer, bears, boats, hunters on skis. They worked at the water’s edge. The highest pictures are the oldest.',
      more: `How does that work? In the Ice Age, kilometres of ice pressed the land down. When it melted the land began to rise, slowly, and it has not finished. Every few hundred years the shore had moved, and there was fresh, smooth rock for new pictures.

A herd of reindeer is driven into a fence. Bears leave rows of footprints that walk over everything. Boats have heads of elk at the front. Nobody knows what it all meant.

They were noticed only in 1973, under moss and grass. Now more than 6,000 are known, and they are a World Heritage Site. Many were painted red in our own time, so that visitors could see them. Most of that paint has now been taken off again, because it wears the rock.`,
      source: 'https://www.altamuseum.no/en/the-rock-art-of-alta',
      at: [-4.4, 8.9, 1.1],
      size: [1.8, 1.5],
    },
    canyon: {
      name: 'The Alta river and its canyon',
      icon: '🎣',
      fact: 'The Alta has cut one of the largest canyons in Northern Europe, up to 400 metres deep. It is also one of the best salmon rivers in the world. People fish it from long, narrow boats, in the light summer nights.',
      more: `British dukes and lords have come here for the salmon since the 1800s. A Duke of Roxburghe liked it so much that his family went on coming for generations. Fish of more than 20 kilos are still caught here.

The lord sat in the middle. The real work was, and is, done by two local boatmen, one at each end, who know every stone. The skill goes from parent to child.

Local people have run the fishing together since 1725. About 700 licences a year are handed out among them by drawing lots. In the 1970s a power station was planned higher up, and the fight over it changed Norway. That story is told in Karasjok.`,
      source: 'https://en.wikipedia.org/wiki/Altaelva',
      at: [5.9, 11.1, 2.3],
      size: [2.2, 2.4],
    },
  },
  topics: {
    burned: {
      name: 'The winter of 1944',
      when: 'When Finnmark was burned',
      text: 'In the autumn of 1944 the German army retreated through the north of Norway, with Soviet troops behind it. It forced people to leave, and burned nearly every house, school, boat and telegraph pole, so that nobody could use them. That is why most buildings here are from the 1950s. Those that are older all have a story about why they are still standing.',
      source: 'https://en.wikipedia.org/wiki/Liberation_of_Finnmark',
    },
    kvens: {
      name: 'The Kvens',
      when: 'One of three peoples in the north',
      text: 'People from northern Finland and Sweden who moved to this coast in the 1700s and 1800s, to farm, fish and work in the mines. They brought the sauna and a language close to Finnish. Kven, Sámi and Norwegian families have lived side by side in Alta for centuries, and many people here have all three among their grandparents.',
      source: 'https://snl.no/kvener',
    },
    boknafisk: {
      name: 'Boknafisk',
      when: 'Half-dried cod',
      text: 'Cod hung outside for a week or two, until it is dry on the outside and still soft within. The wind does the work. It is served with potatoes, stewed peas and a generous amount of bacon, and every family along this coast is sure for how many days the fish should hang.',
      source: 'https://en.wikipedia.org/wiki/Boknafisk',
    },
    cloudberries: {
      name: 'Cloudberries',
      when: 'Gold of the marshes',
      text: 'An orange berry that grows one at a time on the bogs of the north, and will not be farmed. In August people walk for hours to pick them, eat them with whipped cream at Christmas, and never tell anybody where they found them. Visitors may pick enough for themselves. Selling them is only for people who live in Finnmark.',
      source: 'https://en.wikipedia.org/wiki/Rubus_chamaemorus',
    },
  },
})
