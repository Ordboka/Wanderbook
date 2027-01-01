import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'The Oslofjord islands',
  kind: 'area',
  tagline: 'Monks, seaplanes, rabbits and very small cabins, ten minutes from the City Hall by public transport.',
  coords: [59.8714, 10.7205],
  secrets: {
    blue: {
      name: 'The wrong pot of paint',
      icon: '🎨',
      difficulty: 'easy',
      clue: 'On Lindøya somebody is being creative with a brush. The neighbours have noticed.',
      fact: 'Since 1933 a cabin on Lindøya may be red, yellow or green, and nothing else. On all three cabin islands, size and looks are ruled as well. A cabin is allowed to be charming, but not to be different.',
      more: `The rules are there because the land belongs to the state, and because hundreds of families have to share very small islands. On neighbouring Nakholmen, owners have regularly been told to take down a porch or an extra room that had crept out of the wall.

It has not scared anybody away. In 2006 a cabin of 27 square metres on Nakholmen was sold for 2.8 million kroner, a record at the time. Since 2018 the cabins on the three islands have been protected as heritage.`,
      source: 'https://www.oslofjordguide.no/lindya',
    },
    rabbits: {
      name: 'Two rabbits, then a few more',
      icon: '🐇',
      difficulty: 'easy',
      clue: 'Someone on Gressholmen is having lunch. So are the children. And their children.',
      fact: 'Gressholmen, “Grass Islet”, was famous for its wild rabbits. They ate the grass and the protected flowers, until bare soil began to wash away. At Easter 2007 they were removed. Easter, of all weeks.',
      more: `Rabbits are not native to Norway. Somebody must once have let a few go, and the rabbits did the rest.

The southern part of the island has been a nature reserve since 1992, and the flowers won.

The rabbits here are from before.`,
      source: 'https://no.wikipedia.org/wiki/Gressholmen',
    },
    telegraph: {
      name: 'Number four is bad news',
      icon: '🪧',
      difficulty: 'medium',
      clue: 'A tall mast on Nakholmen has shutters, but no windows.',
      fact: 'In 1809, with Europe at war, a mast on Nakholmen was the end of a chain of signal stations along the coast. Shutters flipped up and down to show a number, and the number stood in a code book. Four meant: enemy ships on the horizon.',
      more: `Each station watched the next one through a telescope and passed the message on. In clear weather that was the fastest thing in the country. In fog it was a man on an island with a mast.

Norway was then ruled from Denmark, which was on Napoleon’s side, so the enemy at sea was mostly Britain. There were over 200 messages to choose from. The code was secret, but before long most people along the coast knew what the numbers meant.`,
      source: 'https://mia.no/oslofjordmuseet/a-chat-app-1808style',
    },
    meridian: {
      name: 'The middle of the map',
      icon: '🧭',
      difficulty: 'medium',
      clue: 'A lonely stone on Lindøya is exactly where somebody wanted it.',
      fact: 'In 1833 the astronomer [Christopher Hansteen](hansteen) had a stone put up here, to mark the line that runs north and south through his observatory in the city. Norwegian maps used to count east and west from that line, not from Greenwich.',
      more: `Every map has to begin somewhere. For a long time each country put the zero through its own capital: Paris, Copenhagen, [Christiania](kristiania), which was Oslo’s name at the time. In 1884 most of the world agreed on Greenwich in London.

From the observatory, a stone in the distance due south is handy: point the telescope at it, and you know that your instrument is straight. The observatory still stands, near the Royal Palace.`,
      source: 'https://no.wikipedia.org/wiki/Lind%C3%B8ya',
    },
    camp: {
      name: 'The fence on Hovedøya',
      icon: '🥀',
      difficulty: 'medium',
      clue: 'One old barrack stands near the ruins. It has a story that was not told for a long time.',
      fact: 'After [the war](war), women were locked up here, accused of having been with German soldiers. It was not a crime, and there was no trial. From October 1945 about 1,100 women were held behind barbed wire. In 2018 the prime minister apologised.',
      more: `Most of them were in their twenties, and at least 16 children were there with their mothers. The authorities said that it was to stop disease, and to protect the women from being attacked in the street. Most were not ill. There were searchlights and armed guards.

In the spring of 1946 the minister in charge, Sven Oftedal, came to look. He had himself been a prisoner of the Germans. He ordered the camp closed at once.

The camp had been built for German soldiers. One of the eleven barracks is left.`,
      source: 'https://en.wikipedia.org/wiki/National_Internment_Camp_for_Women_in_Hoved%C3%B8ya',
    },
    beds: {
      name: 'Doctor’s orders: sea and sun',
      icon: '🛏️',
      difficulty: 'medium',
      clue: 'Bleikøya. Why are the beds outdoors?',
      fact: 'From 1885 to 1926 the villa on Bleikøya was a home for children with a kind of tuberculosis. There was no medicine that worked, so they were given fresh air. One patient, Oskar Braaten, grew up to be a well-loved writer, and wrote a story about it.',
      more: `Tuberculosis was the great killer in the crowded streets by the factories. The city sent the children out here, 35 patients at first.

Braaten’s mother worked in a spinning mill and raised him alone. His plays about the mill girls and the children in the back yards are still performed in Oslo.

When the home closed in 1926, cabins were coming up all over the island. The cabin owners bought the villa, and use it for parties.`,
      source: 'https://no.wikipedia.org/wiki/Bleik%C3%B8ya',
    },
    capsule: {
      name: 'Do not open before 3000',
      icon: '✉️',
      difficulty: 'hidden',
      clue: 'A small lighthouse not far from the city is looking after the post.',
      fact: 'When Oslo turned 1,000 years old, people wrote letters to the future. On 15 May 2000 they were sealed in titanium and bolted fast inside the lighthouse on Kavringen. Delivery is in the year 3000.',
      more: `The capsule is shaped like the top of the lighthouse it stands in. The 15th of May is the day of St Hallvard, the city’s patron saint.

Kavringen itself is there because of an accident. The steamship Norge ran aground on this rock in 1890, and two years later the rock had a light on it. In spring and early summer seabirds nest on small rocks like this one, so please keep your distance. The letters can wait.`,
      source: 'https://no.wikipedia.org/wiki/Kavringen_fyr',
    },
    flower: {
      name: '22 + 22 = 44',
      icon: '🌼',
      difficulty: 'hidden',
      clue: 'On a dry rock on the south side of Hovedøya, something very small is a very big deal.',
      fact: 'Oslosildre is a tiny white flower that did not exist before the Ice Age ended. A flower from the cold north met one from the warm south, and their child kept all the chromosomes of both. It grows in this region and in central Sweden, nowhere else.',
      more: `The parents have 22 chromosomes each, and the child has 44. That makes it a species of its own. It was the botanist Gunvor Knaben who worked this out, and she gave it its name in 1954: Saxifraga osloënsis. She had already made one by crossing the parents in a laboratory, before it was found outdoors.

The rock on Hovedøya is limestone, the bottom of a warm, shallow sea more than 400 million years ago. Plants love it. Few places in Norway have so many kinds on so little land. Look, but do not pick.`,
      source: 'https://snl.no/oslosildre',
    },
  },
  sights: {
    monastery: {
      name: 'The monastery on Hovedøya',
      icon: '⛪',
      fact: '[Cistercian](cistercians) monks lived on this island for almost 400 years, and owned over 400 farms, woods and fishing rights. Then their abbot backed the wrong king. In 1532 soldiers from the fortress across the water arrested him, and the place was plundered and burned.',
      more: `The monks had come from Kirkstead in England in 1147. There was already a small church here, for the English saint Edmund, and they built the rest around it: a square garden, with a dining hall, a dormitory and a room for meetings on three sides, and the church to the north.

The king that the abbot supported was Christian II, who had been driven from the throne and tried to win it back. The fortress stayed loyal to the other one. A few years later the Reformation came, and all monasteries in Norway were closed.

The ruins were then a very convenient quarry. A good deal of the monastery is now part of Akershus fortress.`,
      source: 'https://en.wikipedia.org/wiki/Hoved%C3%B8ya_Abbey',
      at: [4.8, -12.4, 1.1],
      size: [2.6, 2.2],
    },
    cabins: {
      name: 'The cabins on Lindøya',
      icon: '🏕️',
      fact: 'From about 1905 workers from the city came here in summer with a tent. Then with a hut that could be taken apart, and was, every autumn. And then one autumn it was not. Today there are almost 300 cabins on an island you can cross in ten minutes.',
      more: `They rowed over from the factories along the river. Around 1920 there was a midsummer dance that got so far out of hand that the authorities banned everybody from staying. The boat club begged for another chance, and promised to keep order and pay rent. That is how the rules began, and there are still a lot of them.

The families own the cabins, and the state owns the ground. Electricity came in 1954 and water in 1960, and the cabin owners dug the ditches themselves. Unpaid work that everybody turns up for is called [dugnad](dugnad).

Nakholmen has about 180 cabins, and Bleikøya about 90. Nobody has a car, as there is nowhere to go.`,
      source: 'https://no.wikipedia.org/wiki/Lind%C3%B8ya',
    },
    airport: {
      name: 'The airport on Gressholmen',
      icon: '🛩️',
      fact: 'From 1927 to 1939 this was Oslo’s main airport, and it had no runway. Planes landed on the fjord, and a motorboat took the passengers to town. In 1927 you could leave here at 07:35 and be in Berlin at 16:55.',
      more: `The plane was a flying boat from Deutsche Luft Hansa, and it stopped in Gothenburg, Copenhagen and Stettin on the way. It carried 636 passengers in its first season, which was summer only: a harbour full of ice is no good to a flying boat. Later there was a route all the way up the coast to Tromsø.

The trouble was that the runway was also the way into Oslo’s harbour, and full of ships. In 1939 Fornebu opened, with proper ground to land on.

The big hangar is still here. It is full of pleasure boats now, and the inn next door does good business in summer.`,
      source: 'https://en.wikipedia.org/wiki/Gressholmen_Airport',
    },
    lamp: {
      name: 'Heggholmen lighthouse',
      icon: '🏮',
      fact: 'The first light in the inner [Oslofjord](oslofjord) was a red lamp in the wall of a private house. In 1827 a sailor on Heggholmen, Svend Iversen, promised the harbour to keep it burning, for four silver coins and the use of the island. The present house is from 1876.',
      more: `The lamp was lit from 15 July to 15 May. In the light summer nights nobody needed it, and when the fjord froze over there was nobody to see it.

From 1837 to 1874 it was women who kept the light. Later came a tower on the roof with a bell for foggy days. In 1928 this was the first lighthouse in Norway to run on electricity, and in 1972 the last keeper left.`,
      source: 'https://no.wikipedia.org/wiki/Heggholmen_fyr',
    },
    dump: {
      name: 'Langøyene, made of rubbish',
      icon: '🗑️',
      fact: 'This used to be two islands. From 1904 Oslo filled the strait between them with its rubbish, until they were one. The dump closed in the late 1940s, got a lid of grass and sand, and in 1952 it opened as a beach. The football pitch is in the middle of it.',
      more: `In the 1930s about 50,000 tonnes a year came out by barge. On the mainland people complained about the smell, the smoke and above all the flies. The local council ordered the dump to close, and fined the manager 200 kroner. He refused to pay, and carried on.

In 2013 old rubbish began to work its way up through the grass, with lead and mercury in it. The whole middle was then covered again, with hundreds of thousands of tonnes of clean sand and gravel.

It is a lovely place, really. In summer you can put up a tent on the northern part, and sleep on it.`,
      source: 'https://no.wikipedia.org/wiki/Lang%C3%B8yene',
      at: [1.6, 13.6, 0.9],
      size: [3.4, 3],
    },
    dyna: {
      name: 'Dyna lighthouse',
      icon: '🦞',
      fact: 'A house on a reef, with three lives. From 1874 a keeper lived here and looked after the light. When it became automatic in 1956, the house went to a school for frogmen. Since 1992 people come by boat to eat seafood.',
      more: `The keeper at Dyna also looked after the light on Kavringen, about two kilometres away. When it needed him, he had to go by boat, whatever the weather. The stone under the house was quarried on Nakholmen, the nearest island.

The lamp still works. It shows white, red or green, depending on where you are. White means that you are on the right course. If you see red or green, turn until you do not.`,
      source: 'https://lokalhistoriewiki.no/wiki/Dyna_fyr',
    },
  },
  topics: {
    cistercians: {
      name: 'The Cistercians',
      when: 'An order of monks, founded in 1098',
      text: 'Monks who thought that other monks had become too comfortable. They began at Cîteaux in France, wore habits of undyed wool, and settled in lonely places, to pray and work with their hands. They turned out to be very good farmers, so the order that wanted to be poor became rich.',
      source: 'https://en.wikipedia.org/wiki/Cistercians',
    },
    hansteen: {
      name: 'Christopher Hansteen',
      when: 'Astronomer and physicist, 1784–1873',
      text: 'He helped to run the office that measured and mapped Norway, edited the national almanac, and built the observatory. His great interest was why a compass does not point exactly north. To find out, he travelled through Siberia from 1828 to 1830, measuring the Earth’s magnetism on the way.',
      source: 'https://en.wikipedia.org/wiki/Christopher_Hansteen',
    },
    dugnad: {
      name: 'Dugnad',
      when: 'Say: DOOG-nahd',
      text: 'Work that a group does together for free: painting the clubhouse, raking the school yard, digging a water pipe across an island. Nobody has to come, and everybody knows who did not. Afterwards there are waffles or hot dogs. In 2004 it was voted Norway’s national word.',
      source: 'https://en.wikipedia.org/wiki/Communal_work',
    },
  },
})
