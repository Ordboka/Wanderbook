import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Nordkapp & Hammerfest',
  kind: 'city',
  also: ['North Cape'],
  tagline: 'A famous cliff, two small towns that both claim to be the furthest north, and reindeer with plans of their own.',
  coords: [71.08, 25.75],
  was: ['norway/nordkapp'],
  secrets: {
    bamse: {
      name: 'The dog with a bus pass',
      icon: '🐶',
      difficulty: 'easy',
      clue: 'On the quay in Honningsvåg, two sailors disagree. The biggest member of the crew will not have it.',
      fact: 'Bamse, a St Bernard from Honningsvåg, was an official crew member on a Norwegian warship in the [Second World War](war). If sailors started a fight, he put his paws on their shoulders until they calmed down.',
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
      more: `They have come to this island for the summer grass for far longer than there has been a town on it. For the [Sámi](sami) families who own them, this is summer pasture. The town and the herders have argued about the fence for years.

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

The chain ran through three countries then. With today’s borders it is ten, from Norway to Ukraine, and they share it as one [World Heritage Site](worldheritage). The column stands at Fuglenes, at the northern end.`,
      source: 'https://en.wikipedia.org/wiki/Struve_Geodetic_Arc',
    },
    swim: {
      name: 'Bus there, swim home',
      icon: '🏊',
      difficulty: 'medium',
      clue: 'Look at the narrow strait south of the North Cape’s island. The commuters are gathering on the beach.',
      fact: 'Thousands of reindeer spend the summer on [Magerøya](mageroya), the island of the North Cape. In spring they are now driven there by lorry. In autumn they swim back, across the narrowest part of the strait.',
      more: `[Sámi](sami) families from around Karasjok have moved their herds to this coast for hundreds of years. In spring the cows are carrying calves and the water is icy, so they get a lift. In autumn the calves are big enough, and everybody swims. It is more than a kilometre.

Reindeer are good at it. Every hair in their coat is hollow and full of air, so they float like a cork.

People take the tunnel. It opened in 1999, and goes 212 metres below the sea. Then again, they have never had to queue for the water.`,
      source: 'https://lokalhistoriewiki.no/wiki/Reinflyttinga_til_Mager%C3%B8ya',
    },
    knivskjell: {
      name: 'Nobody looks to the left',
      icon: '📏',
      difficulty: 'medium',
      clue: 'Everybody stands by the globe on the North Cape. On the low headland next door there is one lonely pile of stones.',
      fact: 'The North Cape is not the northernmost point, not even of its own island. The headland beside it, Knivskjelodden, reaches about 1,450 metres further. There is no road and no café: you walk nine kilometres each way.',
      more: `It is low and flat, and slides quietly into the sea. The North Cape is a cliff of about 300 metres. You can see why the sailors chose that one.

From the tip you get the best view of the famous cliff, with all the people on top of it. There is a book to sign in.

Neither of them is on the mainland. The last point there is further east, and even harder to reach.`,
      source: 'https://en.wikipedia.org/wiki/Knivskjelodden',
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
  },
  sights: {
    cape: {
      name: 'The North Cape plateau',
      icon: '🥂',
      fact: 'Tourists came here long before there was a road. Until 1956 you arrived by ship, were rowed ashore in the bay Hornvika, and climbed about 300 metres up a steep path. In long skirts, if that was the fashion.',
      more: `An English ship gave the cape its name in 1553. She was looking for a way to China north of Russia, and did not find it. [King Oscar II](oscar2) climbed up in 1873, and after that everybody wanted to. Thomas Cook, the travel agent, sent his first group in 1875.

Now there is a road, and a hall dug down into the rock. By the cliff stands Children of the Earth: seven big round pictures, made from what seven children from seven countries drew when they visited in 1988.

In winter you cannot simply drive here. A few times a day a snowplough sets off, and the buses and cars follow it in a line. If the wind is too strong, nobody goes.`,
      source: 'https://en.wikipedia.org/wiki/North_Cape_(Norway)',
      at: [5.5, -6.6, 2.5],
      size: [2.2, 1.9],
    },
    honningsvag: {
      name: 'Honningsvåg',
      icon: '🍞',
      fact: 'When people came home to Honningsvåg in 1945, only the white church stood. The [town had been burned](burned). So they lived in the church, cooked in it and baked their bread in it, until there were houses again.',
      more: `Nobody knows for certain why the church was spared. It was built in 1885. By Christmas 1945 there were barracks to live in, and the church could be a church again.

The colourful houses you see were built after the war. The cafés by the harbour serve [boknafisk](boknafisk), with [cloudberries](cloudberries) afterwards if you are lucky. Fishing is still the reason why the town is here. In summer cruise ships tie up at the quay, many of them longer than the main street, and the passengers get on a bus to the North Cape.`,
      source: 'https://kirken.no/nb-NO/fellesrad/nordkapp/visit-honningsvag-church',
      at: [7.5, -3.15, 1.5],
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
      at: [-4.6, 0.6, 1.3],
      size: [1.7, 1.5],
    },
    melkoya: {
      name: 'Melkøya',
      icon: '🔥',
      fact: 'Under the [Barents Sea](barents) lies a gas field called Snøhvit, “Snow White”. You cannot see it: everything is on the sea bed. The gas comes through a pipe 143 kilometres long to this island, and leaves by ship.',
      more: `A pipe to Europe would have been too long. So the gas is cooled to about 160 degrees below zero. Then it turns into a liquid that takes up only a six-hundredth of the space, and fits in a ship.

The plant opened in 2007 and gave Hammerfest new schools, a new culture house and a lot of young families. It also gave the country an argument that is still going on, about gas, climate and reindeer land.

Melkøya means “the milk island”. The big flame is a safety valve. It burns when the plant has gas it cannot use.`,
      source: 'https://www.equinor.com/energy/snohvit',
      at: [-8.4, -1.3, 1.7],
      size: [1.7, 1.5],
    },
  },
})
