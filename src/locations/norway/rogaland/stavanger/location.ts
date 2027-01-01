import { defineLocation } from '@/core/types'

// The town itself. Its fields and beaches are on the map of Rogaland now, and the cliffs have a page of their own: Lysefjord.
export default defineLocation({
  name: 'Stavanger',
  kind: 'city',
  tagline: 'A white wooden town that has lived off sardines and then off oil. Ships taller than its streets come to have a look.',
  coords: [58.97, 5.73],
  was: ['norway/stavanger'],
  secrets: {
    iddis: {
      name: 'It is raining labels',
      icon: '🐟',
      difficulty: 'easy',
      clue: 'The children outside the sardine factory keep looking up at the roof.',
      fact: '“Iddis” is what Stavanger made of the word “etikett”, the label on a sardine tin. Children collected and swapped them like stamps. Sometimes somebody threw a whole pile into the wind, and everybody ran.',
      more: `In the first half of the 1900s Stavanger was the sardine capital of Norway, with canning factories all over town. Small fish were threaded on rods, smoked, packed in oil and sent all over the world, and every brand needed a picture that stood out in a shop on another continent: kings, ships, polar explorers. At least 30,000 different labels were printed.

The pictures were the brightest thing many children had seen. They folded them into boats and planes and gambled with them at marbles. Some of the printers probably helped, and let spare sheets find their way out.

The Canning Museum, in an old factory, now shares a roof with the Printing Museum. Together they are called Iddis too.`,
      source: 'https://www.herripedia.com/iddiketts-or-iddis/',
    },
    sloop: {
      name: 'One ticket to America, please',
      icon: '⛵',
      difficulty: 'easy',
      clue: 'People keep walking onto a very small ship by the eastern shore. Count them, if you can.',
      fact: 'In July 1825 the sloop Restauration left Stavanger with 52 people on board, bound for New York. They were the first organised group of Norwegian emigrants. They arrived after 98 days, and by then there were 53 of them: a girl had been born on the way.',
      more: `Several of the travellers were Quakers, or close to them, and hoped to live more freely on the other side.

The welcome was mixed. By American law the ship was far too small for so many passengers. It was seized, the captain was arrested and there was a large fine. In November President John Quincy Adams let them off. The ship was sold, for much less than it had cost.

About 800,000 Norwegians followed over the next hundred years, and only Ireland sent a larger share of its people.`,
      source: 'https://en.wikipedia.org/wiki/Restauration_(ship)',
    },
    iron: {
      name: 'Man overboard, or not',
      icon: '🗿',
      difficulty: 'medium',
      clue: 'A lady by the harbour is very worried about a man in the water. He does not seem to be worried at all.',
      fact: 'The British artist Antony Gormley put 23 iron men in Stavanger. All are the same, and as tall as he is. They stand in a line through the town, from the art museum down to the harbour. The last one is up to his chest in the sea.',
      more: `The work is called Broken Column, and it dates from 2003. If you could stack the men on top of each other, each would begin where the one before him ends: every one stands exactly his own height lower than the last. On this map the steps are smaller, or the first man would be up among the gulls.

They stand where people live: in a street, by a car park, in somebody’s way. Most of the town walks past without looking up. Visitors tend to apologise when they bump into one.`,
      source: 'https://www.fjordnorway.com/en/see-and-do/broken-column',
    },
    nuart: {
      name: 'The cat on the wall',
      icon: '🎨',
      difficulty: 'medium',
      clue: 'East of the centre somebody on a ladder is spoiling a perfectly good grey wall. A dog has an opinion.',
      fact: 'Every autumn since 2001 street artists from all over the world have come to Stavanger and painted on its walls, with permission. Nuart is one of the oldest festivals of its kind. A walk through the eastern part of town is a walk through a gallery.',
      more: `It began as a side show to a music festival. A few years later the walls had taken over.

Some pictures cover a whole house. Others are the size of a hand, down by a drainpipe, and you find them when you tie your shoe. They stay until the weather or the next painter takes them.

A town with so many white wooden houses is perhaps a daring place to hand out spray cans. So far the two have got on well.`,
      source: 'https://en.wikipedia.org/wiki/NuArt_Festival',
    },
    hair: {
      name: 'Ten years without a comb',
      icon: '💈',
      difficulty: 'medium',
      clue: 'A king by the water has made a promise about his head.',
      fact: 'The sagas say that [Harald](fairhair) swore not to cut or comb his hair until he was king of all Norway. It took about ten years. Then an earl gave him a haircut, and “Shaggy Harald” became “Harald Fairhair”.',
      more: `According to the story it began with a proposal. Harald sent men to ask for the hand of Gyda, a king’s daughter. She answered that she would not waste herself on a man who ruled only a few small counties, and he could come back when he had the whole country. Harald thought this was a fair point, and made his vow.

The haircut was done by Ragnvald, Earl of Møre. The man who wrote it down, [Snorri Sturluson](snorri), lived in Iceland more than 300 years later, so historians take the hair with a pinch of salt. It is still the best known haircut in Norway.`,
      source: 'https://en.wikipedia.org/wiki/Rognvald_Eysteinsson',
    },
    tobias: {
      name: 'Tobias in the tower',
      icon: '🔭',
      difficulty: 'hidden',
      clue: 'High up, an old man with a beard is keeping an eye on every chimney.',
      fact: 'From the Valberg tower, watchmen looked out for fire in the wooden town. The last was Tobias Sandstøl, who climbed down for good in 1922. People here will tell you he became Tobias in the tower, the wise old man in [Cardamom Town](cardamom).',
      more: `The tower was finished in 1853 and the watchmen had a room in it. A town of wooden houses with stoves, candles and fish smokehouses gave them plenty to look at. If something burned, they raised the alarm.

In the children’s book Tobias also watches the weather. His job is to look out of the tower and tell people whether it will be nice today.`,
      source: 'https://snl.no/Valbergt%C3%A5rnet',
    },
    palms: {
      name: 'Retired, with palm trees',
      icon: '🌴',
      difficulty: 'hidden',
      clue: 'What is that tree doing on an island in the North Sea wind?',
      fact: 'When bad health ended Åsmund Bryn’s working life, he did not move somewhere warmer. He went to his windy cabin on the island Sør-Hidle and planted pine trees against the wind. Behind them grew a garden with palms and cacti, now called Flor & Fjære.',
      more: `Åsmund and Else Marie Bryn bought the small farm in 1965, and the planting began in earnest in 1987. The pines did their job, and in the shelter the garden kept growing. In 1995 their son Olav and his wife Siri opened a restaurant in the middle of it. Now the third generation runs it, and guests arrive by boat from Stavanger all summer.

It is still at the same latitude as southern Alaska. When the season is over, plants that dislike frost spend the winter in a large greenhouse.`,
      source: 'https://florogfjare.no/en/about-flor-fjare/',
    },
  },
  sights: {
    vagen: {
      name: 'Vågen, the harbour',
      icon: '🚢',
      fact: 'Stavanger grew around this narrow bay. Big cruise ships can sail right into the middle of town, and then they are the tallest thing in it. In 2023 there were 203 visits, with 570,000 passengers. About 150,000 people live here.',
      more: `It is handy for the visitors, who can walk off the ship and be lost in the old lanes five minutes later. For those who live by the quay, it is like having a block of flats move in for the day.

The town has now decided how much is enough: from 2026 at most two ships and 8,000 passengers a day.

In summer the quay is also full of people who are only there to eat, at [Gladmat](gladmat). The tents by the head of the harbour are still up.`,
      source: 'https://www.seatrade-cruise.com/ports-destinations/calls-unity-stavanger-combat-negative-press',
    },
    dye: {
      name: 'Øvre Holmegate, the coloured street',
      icon: '💇',
      fact: 'In 2005 the hairdresser Tom Kjørsvik thought his street looked dull and wanted more people to stop by. The artist Craig Flannagan made a colour plan for the houses. One owner said no and has kept to it. Now Øvre Holmegate is the street everybody photographs.',
      more: `Everyone calls it Fargegata, the Colour Street. The owners and the city all had to agree on the colours, and some of them would not live with pink. It took years of talking and rather less time to paint. The cars had to leave, and cafés moved out onto the paving.

Stavanger likes to eat outside in general. Every summer the harbour fills with cooks for the food festival [Gladmat](gladmat).`,
      source: 'https://lifeinnorway.net/ovre-holmegate',
    },
    oldtown: {
      name: 'Gamle Stavanger',
      icon: '🏘️',
      fact: 'Old Stavanger: around 170 small white wooden houses from the 1700s and 1800s, home to sailors and craftsmen. Some once stood in other places. If you moved, it was quite normal to take the house with you.',
      more: `Timber houses are a kit of logs. You can mark them, take them apart and build them again, so people did.

After the [Second World War](war) the houses were shabby, and most people wanted to pull them down for something modern. The architect Einar Hedén asked the city to spare them. He was fairly alone at first. In 1956 the council agreed to keep the area, and today it is the best known address in town. People still live here, so be kind to the flower pots.`,
      source: 'https://en.wikipedia.org/wiki/Gamle_Stavanger',
      at: [-10, -1.6, 2.7], size: [4, 5],
    },
    cathedral: {
      name: 'Stavanger Cathedral',
      icon: '⛪',
      fact: 'This stone church has stood here for some 900 years; the town counts its birthday from 1125. Its first bishop, Reinald, came from England and brought a holy treasure: an arm of [Saint Swithun](swithun), whose day is all about rain.',
      more: `A piece of a saint made a church important. Pilgrims might travel to see it, and a town could grow around it. The arm was still on the cathedral’s list of treasures in 1517. After the Reformation it disappeared.

In 2024 archaeologists digging below the floor found a small gilded copper plate and a silver medallion, which they believe may come from the box that held the relic. The saint himself has not been seen.

In English folklore, rain on Saint Swithun’s day means rain for forty days. In Stavanger nobody would notice the difference.`,
      source: 'https://en.wikipedia.org/wiki/Stavanger_Cathedral',
      at: [-0.3, 4, 2.9], size: [2.6, 1.8],
    },
    swords: {
      name: 'Swords in Rock',
      icon: '⚔️',
      fact: 'Three bronze swords, ten metres tall, stand in the rock by the [Hafrsfjord](hafrsfjord). Here [Harald Fairhair](fairhair) is said to have won the battle that made Norway one country, around 872. The biggest sword is his. The others belong to the kings he beat.',
      more: `The sculptor Fritz Røed made them, and [King Olav V](olav5) unveiled them in 1983. The swords are planted in solid rock so that nobody can ever pull them out again. It is a monument to a battle, and to peace.

Nobody knows the exact spot or the exact year. The oldest source is a poem from shortly afterwards, which describes shields, ships and beaten men fleeing across Jæren, and is clearly on Harald’s side.`,
      source: 'https://en.wikipedia.org/wiki/Sverd_i_fjell',
      at: [-13, 8.3, 3.4], size: [3.6, 2.2],
    },
    oil: {
      name: 'The Petroleum Museum',
      icon: '🛢️',
      fact: 'In 1969 the company Phillips had found almost nothing and wanted to leave the [North Sea](northsea). But the rig was already paid for, so it drilled one more hole, and hit one of the largest oil fields at sea. Stavanger became the oil capital.',
      more: `The field is called Ekofisk, and it lies about 300 kilometres out at sea. On 25 October 1969 a worker noticed brown stripes and a strange smell in the mud from the drill. The world was told in June 1970. The museum by the harbour looks a little like a platform itself.

Much of the money went into a savings account for the whole country, the [oil fund](oil). Norwegians also argue about the other side of the bill: burning oil and gas heats the planet.

Working at sea has cost lives. The museum tells about the [Alexander L. Kielland](kielland) accident of 1980.`,
      source: 'https://ekofisk.industriminne.no/en/the-discovery-which-changed-norway',
      at: [1.95, -4.8, 1.9], size: [2.2, 2.2],
    },
  },
  topics: {
    swithun: {
      name: 'Saint Swithun',
      when: 'Bishop of Winchester in England, died around 863',
      text: 'He is said to have asked for a humble grave outside, where the rain could fall on him. When the monks moved him into a fine church a century later, the story goes, it poured for forty days. So the English say that rain on his day, 15 July, brings forty more days of it. Weather records do not agree. Stavanger’s cathedral was dedicated to him.',
      source: 'https://en.wikipedia.org/wiki/Swithun',
    },
    cardamom: {
      name: 'Cardamom Town',
      when: 'Children’s book by Thorbjørn Egner, 1955',
      text: 'When the Robbers Came to Cardamom Town is known by heart in most Norwegian families. In a sunny little town live a kind policeman, a talking camel and three robbers who steal food and never wash. There is only one law: do not bother others, be nice and fair, and otherwise do as you please. Tobias, with his long beard, lives in the tower.',
      source: 'https://en.wikipedia.org/wiki/When_the_Robbers_Came_to_Cardamom_Town',
    },
    gladmat: {
      name: 'Gladmat',
      when: 'Four days of eating, every summer',
      text: 'The name means “happy food”. It calls itself the biggest food festival in Norway. Restaurants and food producers fill the middle of the town with stands and good smells. Around Stavanger there is both good farmland and the sea, so it is mostly a short trip from field to fork.',
      source: 'https://www.fjordnorway.com/en/see-and-do/gladmatfestivalen-food-festival-in-stavanger',
    },
  },
})
