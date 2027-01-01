import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Tøyen',
  kind: 'area',
  tagline: 'Tropical plants, real dinosaurs, and a library that will not let your parents in.',
  coords: [59.9184, 10.7698],
  pin: [8.4, -2.8, 0.3],
  secrets: {
    viking: {
      name: 'Seeds below deck',
      icon: '🌱',
      difficulty: 'easy',
      clue: 'A ship has run aground in the middle of the lawn. It seems to be growing.',
      fact: 'The Viking Garden is a ship, 33 metres long, planted with things the Vikings grew and used. They brought plants home from their travels, some on purpose and some by accident, as seeds in the ship’s ballast.',
      more: `Ballast is the weight in the bottom of a ship that keeps it upright. It was often just stones and soil, shovelled aboard in one country and tipped out in another. Any seeds in the soil had travelled free of charge.

So a plant growing wild near an old harbour can be a clue for historians: somebody came here by sea, long ago.

The ship also holds rocks and animal products. Vikings traded grinding stones, and pots carved from soapstone, a rock so soft that you can cut it with a knife.`,
      source: 'https://www.nhm.uio.no/english/botanical-garden/thematic-gardens/viking-garden/',
    },
    biblo: {
      name: 'Sorry, you are too old',
      icon: '📚',
      difficulty: 'easy',
      clue: 'There is an old truck parked among the books. Watch who gets past the door.',
      fact: 'Biblo Tøyen is a public library for people aged 10 to 15. Adults are not let in, not even parents. You can read in an old ski lift or a wheelbarrow, and the Volvo truck, called Teddy, has a kitchen in the back.',
      more: `Children this age are often too old for the after-school club and too young to hang about in town, so the city of Oslo built them a place of their own. The designers began by asking children what they wanted.

The few adults inside work there, or help with homework and workshops.

It is not all about books. There are code clubs, films and cooking, and nobody minds if you just lie down in a wheelbarrow and do nothing.`,
      source: 'https://designinglibraries.org.uk/libraries/biblo-toyen-a-library-just-for-kids/',
    },
    granny: {
      name: 'What the nose remembers',
      icon: '🌸',
      difficulty: 'medium',
      clue: 'Behind a small fence, somebody has stopped to smell a very old flower.',
      fact: 'Great-granny’s Garden saves flowers that grew in Norwegian gardens in the 1950s or earlier and are hard to buy now. It is also made for people with dementia, because a familiar scent can bring back a memory that words cannot.',
      more: `The plants were collected from old gardens all over the south-east of Norway. They have grown used to the cold here, and may be tougher than the modern kinds.

The paths go round, and there is a low fence with small gates, so that nobody can get lost. There are old-fashioned benches, and room for wheelchairs.

Look for southernwood, a herb with a strong smell of camphor. It used to grow by the cowshed door: you rubbed the leaves between your hands, and no longer smelled of cow. The daylilies by the gazebo come from the family of [Thor Heyerdahl](heyerdahl), the explorer.`,
      source: 'https://www.nhm.uio.no/english/botanical-garden/thematic-gardens/great-grannys-garden/',
    },
    ida: {
      name: 'Ida',
      icon: '🐒',
      difficulty: 'hidden',
      clue: 'Some stones open like a book. Try the dark slab in the rock garden.',
      fact: 'Ida lived 47 million years ago, and belongs to the same big group of animals as monkeys and us. Her skeleton is about 95 per cent complete. The museum in Tøyen bought her in 2007, and a scientist named her after his daughter.',
      more: `She was a female about nine months old, 60 centimetres long including the tail, and still had her milk teeth. One hand had been broken and was healing, so she was probably a poor climber. She ended up in a lake at Messel, in what is now Germany, and the mud kept her safe.

A collector found her in 1983 by splitting a stone. That gave two halves, one with most of the skeleton and one much poorer, and they were sold separately. For years hardly any scientist knew that the good half existed.

When she was shown to the world in 2009, headlines called her “the missing link”. Scientists have argued about her place in the family tree ever since. Few of them argue about how lovely she is.`,
      source: 'https://snl.no/Ida_-_fossil',
    },
    dung: {
      name: 'What Tøyen really means',
      icon: '💩',
      difficulty: 'hidden',
      clue: 'Follow your nose to the city farm. The steaming heap there is a history lesson.',
      fact: 'The name Tøyen comes from two Old Norse words: tað, which is manure, and vin, which is meadow. In other words, this was a field with a good layer of dung on it, and in those days that was praise.',
      more: `The name is older than the city around it. Poor soil was the rule in Norway, so a well-fed meadow was worth boasting about. Later the farm belonged to nuns, then to a chancellor, and in 1812 the king gave it to the new university, which planted a botanical garden. The soil was, of course, excellent.

There is still muck here. The city farm at Kampen, next door, has horses, donkeys, sheep, goats, small pigs and hens. For many small visitors it is the first time they look a sheep in the eye.`,
      source: 'https://en.wikipedia.org/wiki/T%C3%B8yen',
    },
    victoria: {
      name: 'Two nights only',
      icon: '🪷',
      difficulty: 'medium',
      clue: 'In the smaller glasshouse, a queen from the Amazon opens her door after dark.',
      fact: 'The giant water lily in the Victoria House blooms at night. The first evening the flower is white, warm and smells of ripe fruit. Next evening it opens again in pink. Then it is over.',
      more: `It is a trick. In South America, beetles crawl into the warm white flower to feast. At dawn it closes, with the beetles inside. All day they get covered in pollen. When it opens the next night, pink and without scent, they fly off to the next white flower and deliver it.

The house was built in 1876 for this one plant, which was the great sensation of its time: leaves wider than a grown-up is tall, with stiff ribs underneath that keep them flat. It flowered here for the first time in 1879, and more than 2,000 people a day came to see it.`,
      source: 'https://www.nhm.uio.no/english/botanical-garden/thematic-gardens/victoria-house/history.html',
    },
    narr: {
      name: 'Silk on a weekday',
      icon: '🎩',
      difficulty: 'hidden',
      clue: 'On the hill in the north-east corner somebody is far too well dressed for the grass.',
      fact: 'The hill in the north of the park is called Ola Narr, “Ola the Fool”. Ole Arnesen, born in 1803, was a servant to the king’s governor, and wore silk breeches and patent leather shoes even on his day off. He later rented land here, and so did the joke.',
      more: `The silk was hardly his own idea. By one account it was the governor’s wife who wanted him dressed like that, on duty and off.

He did rather well for a fool. When the governor was gone he opened a shop and a restaurant, and then became a farmer. He dressed up for that as well, in a shining white shirt front.

In 1948 and 1949 there was ski jumping on his hill on [17 May](may17), the national day. By then the snow in Oslo is long gone, so it was brought in from the mountains. The silver tray is our addition.`,
      source: 'https://www.oslobyleksikon.no/side/Ola_Narr',
    },
  },
  sights: {
    deal: {
      name: 'The old Munch museum',
      icon: '📜',
      fact: 'For 58 years the paintings of [Edvard Munch](munch) hung in this quiet corner of Tøyen. When the city wanted them by the fjord, one party said yes on one condition: Tøyen must get something back. The deal was a whole list.',
      more: `Munch left his works to the city, nearly 28,000 of them in all, and the museum in Tøyen opened in 1963, a hundred years after he was born. It moved to a tower by the water in 2021.

The deal was signed in May 2013. On the list were a new public pool, a better metro station, repairs to the school, and five years of extra effort to make life better for the people here, many of them families with little money and big plans.

Not every promise came true: a science museum never moved in. But the pool did. It opened in January 2025, with four pools indoors, three outdoors and a very long slide. As of 2026, the old museum has been sold to the state: the National Theatre will use it while its own house is repaired.`,
      source: 'https://no.wikipedia.org/wiki/T%C3%B8yen',
    },
    palmhouse: {
      name: 'The Palm House',
      icon: '🌴',
      fact: 'This glasshouse from 1868 was home to one very stubborn palm. It grew from a seed collected in 1815, and when it reached the ceiling, first its pot was lowered into the cellar, then the roof was raised. In 2000 it broke against the glass and died, 185 years old.',
      more: `The seed came from the Canary Islands, in the luggage of [Christen Smith](smith), the garden’s first director.

Today the middle room tells the history of plants. Look for the Wollemi pine: it was known only as a fossil and thought to be long extinct, until somebody walked into a gorge in Australia in 1994 and found a few of them, quite alive. The room on one side has orange trees that can flower in midwinter. The other is a desert.

In 2026 the glasshouses had to close from August to December, after thieves had taken rare plants. They are open again, with better cameras. Please leave the cuttings where they are.`,
      source: 'https://www.nhm.uio.no/english/botanical-garden/thematic-gardens/palm-house/',
      at: [-3.8, 0.9, 3.8], size: [6, 2.4],
    },
    dinosaurs: {
      name: 'The Natural History Museum',
      icon: '🦕',
      fact: 'Zelda and Zara are real dinosaurs, 74 million years old. They were found together in Montana, USA, and put together again in Oslo. Zelda is 7.5 metres long. Whether Zara was her daughter, nobody can say.',
      more: `They were duck-billed plant-eaters called Hypacrosaurus, and could walk on two legs or four. Nobody can tell from the bones if they were female either. They got girls’ names because the museum’s other dinosaurs already had boys’ names.

About 70 per cent of the bones are real, and the rest are casts. The steel frames were welded in Italy, and then the experts found that Zelda’s tail needed more of a curve than planned. Digging up a dinosaur takes a month or two. Cleaning and mending the bones takes tens of thousands of hours.

The stone building also holds minerals, meteorites and a tiny fossil relative of ours. In real life the dinosaurs stay indoors.`,
      source: 'https://www.sciencenorway.no/dinosaurs/how-do-you-assemble-a-dinosaur/2411733',
      at: [-1.2, -11, 2.7], size: [1.6, 3.7],
    },
    climate: {
      name: 'The Climate House',
      icon: '🌡️',
      fact: 'A small museum about a very large problem, made mainly for young people. It opened in 2020 in the botanical garden, and it does not want to frighten you. It wants you to walk out with ideas.',
      more: `Inside you learn how the climate changes by itself, how people are changing it now, and what can be done. The person in charge has said that she does not want to scare anybody. She wants visitors to walk out with hope.

It should have opened in the spring of 2020. Then a pandemic came, and the house about one global crisis had to wait politely for another.`,
      source: 'https://sciencenorway.no/children-and-youth-climate-change-society-and-culture/now-kids-and-teens-in-norway-have-their-own-climate-house/1701773',
      at: [2.9, -7.4, 2.2], size: [2.2, 2.1],
    },
    kampen: {
      name: 'The wooden houses of Kampen',
      icon: '🏘️',
      fact: 'In the city you had to build in brick, because of fire. Kampen was just outside, so workers put up cheap wooden houses. In 1878 the city border moved, and the rule with it. The houses already standing got to stay.',
      more: `People had seen it coming, and many of the houses went up in the years just before. In 1801 only 25 people lived on this hill.

The city had a point. In 1879, the year after, a fire took part of Kampen. The gaps were filled with tall brick buildings and a brick church, and that is why the streets here look like two towns shuffled together.

It was a poor neighbourhood for a long time. Now the small painted houses with their back gardens are what everybody wants.`,
      source: 'https://lokalhistoriewiki.no/wiki/Kampen_(Oslo)',
      at: [8, 10.6, 2.9], size: [3.4, 3],
    },
    oya: {
      name: 'Øya, the island on dry land',
      icon: '🎸',
      fact: 'Every August the park in Tøyen fills with music. The festival is called Øya, “the Island”, though there is no island here. It began on one in 1999, moved to town two years later, and kept the name.',
      more: `Kalvøya, “Calf Island”, lies just outside Oslo. From there the festival went to a park among medieval ruins, and in 2014, when builders needed the place, it came here.

It also tries to be kind to the planet, and won the city’s environment prize for it in 2005.

The rest of the year the park belongs to dog walkers, footballers, and children with sledges.`,
      source: 'https://en.wikipedia.org/wiki/%C3%98yafestivalen',
      at: [7.65, -9.6, 3], size: [3.2, 1.6],
    },
    bath: {
      name: 'Tøyenbadet, the public pool',
      icon: '🛝',
      fact: 'The old pool closed in 2020, and this one opened in January 2025. One of its pools is outdoors and open all year, so you can swim while snow lands on your hair. The long slide is 110 metres.',
      more: `It is the city’s biggest public bath. There is a 50-metre pool for the serious, a shallow one for the small, and diving towers for the brave.

The outdoor part opens in the middle of May and closes in August. If there is thunder, everybody has to get out.

A new pool was high on the wish list when Tøyen gave up its famous museum. On a hot day the queue tells you what people think of the swap.`,
      source: 'https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/toyenbadet/',
      at: [11.8, -5.4, 2.6], size: [3.4, 3.4],
    },
    enerhaugen: {
      name: 'Enerhaugen',
      icon: '🏢',
      fact: 'Four tower blocks on a hill that used to be a village. Until 1960 it was full of tiny wooden houses in crooked lanes, and everybody fetched their water from a pump in the street. Then it was all pulled down. Five houses got away.',
      more: `It was a poor suburb. In 1801 only 22 people lived on this hill, in the 1880s about 1,800, often a whole family in one room, with a lodger. One woman sold cakes and soda pop from her home for more than thirty years.

The city decided that nobody should have to live like this, and it was not wrong. Many were sad about it all the same, and people still argue. The towers have up to 15 floors, a view, and water in the kitchen.

The five houses were taken apart and put up again at the open-air museum at Bygdøy, on the other side of town. You can walk in and see how small one room is.`,
      source: 'https://norskfolkemuseum.no/en/enerhaugen-and-hammersborg',
      at: [-6.9, 13, 4.2], size: [3.2, 3.2],
    },
  },
  topics: {
    smith: {
      name: 'Christen Smith',
      when: 'Botanist, 1785–1816',
      text: 'A Norwegian doctor who loved plants more than patients. He was put in charge of the new garden at Tøyen, and went travelling to find things to grow in it. In 1815 he explored the Canary Islands. The year after he joined a British expedition up the Congo River, and died there of fever, 30 years old. He never saw his palm grow up.',
      source: 'https://en.wikipedia.org/wiki/Christen_Smith',
    },
    heyerdahl: {
      name: 'Thor Heyerdahl',
      when: 'Explorer, 1914–2002',
      text: 'In 1947 he and five others sailed a raft of balsa logs, the Kon-Tiki, from Peru to Polynesia. It took 101 days. He wanted to prove that people from South America could have settled the islands. Most researchers think the settlers came from Asia, but nobody has forgotten the raft. You can see it in a museum in Oslo.',
      source: 'https://www.worldhistory.org/Kon-Tiki_Expedition/',
    },
  },
})
