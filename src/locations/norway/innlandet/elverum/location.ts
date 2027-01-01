import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Elverum & Finnskogen',
  kind: 'area',
  tagline: 'A small town on Norway’s longest river, and behind it a forest that goes on into Sweden. In 1940 a king said no here.',
  coords: [60.74, 12.2],
  secrets: {
    hunt: {
      name: 'Sitting very still',
      icon: '🫎',
      difficulty: 'easy',
      clue: 'At the edge of the forest a hunter has been waiting since five in the morning. He really ought to turn round.',
      fact: 'In the season 2025–26 hunters in Norway shot 26,609 elk, 306 of them here in Elverum. That sounds quick. Most of an elk hunt is sitting on a small stool in the forest, with a flask of coffee, listening to nothing happening.',
      more: `The hunt is in autumn, and for many people inland it is the high point of the year. The team is often the same neighbours, brothers and sisters every time. Some drive the animals or go with a dog. The others are each given a post, and stay there.

The meat is shared out afterwards, and fills a good many freezers. How many animals may be taken is decided in advance, so that there will be elk next year too. Without hunting the forest would soon have far more of them than it can feed.

The elk has excellent ears and a very good nose. It often knows about the hunter long before he knows about the elk.`,
      source: 'https://www.ssb.no/jakt-i-din-kommune/elverum',
    },
    rye: {
      name: 'Ten forgotten grains',
      icon: '🌾',
      difficulty: 'medium',
      clue: 'In the forest there is a patch of burnt ground. A man on his knees is counting to ten.',
      fact: 'The Forest Finns grew a rye of their own in the ashes of burnt forest. It was thought to be lost. In the 1970s a man looked in an old drying shed in [Finnskogen](finnskogen), and found ten grains. He sowed them. Seven came up.',
      more: `Farming with fire went like this: you felled a piece of forest, let it dry, burned it, and sowed rye while the ashes were still fresh. The harvest was excellent for a year or two. Then you started again somewhere else.

The farmers who owned the forest took a different view of this, since they had planned to sell those trees. In time it was forbidden.

The man was Per Martin Tvengsberg, and the rye is now on Norway’s official list of old varieties worth keeping. All of it comes from the seven.`,
      source: 'https://www.uia.no/naturmuseum/english/exhibitions/Beredskapshage/Svedjerug.html',
    },
    republic: {
      name: 'A republic for three days',
      icon: '🎪',
      difficulty: 'medium',
      clue: 'Deep in the forest a small country is about to declare its independence. There will be accordion music.',
      fact: 'Every July the village of Svullrya leaves the Kingdom of Norway and becomes the Republic of [Finnskogen](finnskogen). It has a government and a flag, and you can become a citizen, with a diploma. After three days it goes back to being Norway.',
      more: `It has done so since 1970, during a festival of music, food and Forest Finn traditions.

The first president was the writer Åsta Holth, who had grown up in these forests and wrote about the people in them. She was made president for life, and served until she died in 1999. Nobody since has been thought worthy of that title.

As revolutions go it is a very orderly one. Everybody helps to tidy up afterwards.`,
      source: 'https://lokalhistoriewiki.no/wiki/Republikken_Finnskogen',
    },
    market: {
      name: 'The carnival of the valley',
      icon: '🛷',
      difficulty: 'medium',
      clue: 'North of the church two men are shaking hands on something with a bushy tail. It is about to get colder.',
      fact: 'For centuries people came here by sledge for the Grundset market, held in winter, when the snow made good roads. Norwegians and Swedes traded furs and much else. It was nicknamed the carnival of [Østerdalen](osterdalen), so it was not only about furs.',
      more: `People came from valleys far away, and from the capital. They often travelled together, one sledge behind another, for days. After a long, dark winter on a lonely farm it must have been quite something to see so many faces at once.

The first market place is thought to have been at Grundset, a few kilometres up the river. Since the first half of the 1700s it has been in the middle of Elverum.

Foxes were still changing hands at the market in March 1970. There are pictures.`,
      source: 'https://lokalhistoriewiki.no/wiki/Grundsetmarkedet',
    },
    sauna: {
      name: 'The ones who kept bathing',
      icon: '♨️',
      difficulty: 'hidden',
      clue: 'After dark there is smoke by the forest lake, and somebody is about to be very hot and very cold.',
      fact: 'Norwegians once bathed in steam too. Then the custom died out, and the bath houses were used for drying grain. For some 300 years almost only people with Finnish roots kept it up: the Kven in the far north, and the Forest Finns here.',
      more: `A smoke sauna is a small log house with a pile of stones over a fire, and no chimney. You burn wood for hours, let the fire die and the smoke out, and throw water on the hot stones. It is dark, it smells of tar, and it is as soft as a warm blanket.

Several of the old ones are still standing in [Finnskogen](finnskogen). The open-air museum Finnetunet has one, next to the two other kinds of house that the Forest Finns filled with smoke.

Today saunas are in fashion again all over Norway. Here they can say that they never stopped.`,
      source: 'https://www.visitnorway.com/things-to-do/saunas/history/',
    },
  },
  sights: {
    museum: {
      name: 'The Forest Museum',
      icon: '🌲',
      fact: 'A museum about all that people do in a forest: fell it, hunt in it, fish in it and sleep in it. In 1955 the town gave it an island in the river. That is where it keeps its cabins, and altogether it has about 70 old buildings.',
      more: `The cabins are small, because they were for men who only came in to eat, dry their socks and sleep. Lumberjacks lived like this for weeks in winter, far from the nearest road, and a good cook was worth more than a good saw.

Inside the big building are stuffed animals, traps, boats and one of the largest freshwater aquariums in the country, so you can look the fish of the river in the eye.

There is more than enough to write about: over a third of Norway is forest, and a good deal of it is right outside.`,
      source: 'https://snl.no/Norsk_skogmuseum',
    },
    smokehouse: {
      name: 'The smoke house',
      icon: '🔥',
      fact: '[Forest Finns](forestfinns) lived in houses with a huge stone oven and no chimney. The smoke went straight into the room, gathered under the ceiling and slipped out through a hatch. You stayed below it, and kept warm.',
      more: `It sounds like a mistake, but it is clever. A chimney lets most of the heat out. Here the big pile of stones took it in, and gave it back all night.

One farmhouse from about 1830 has a single bed, right up against the side of the oven. There was also room to sleep on top of it, for those who wanted to be warm all the way through.

The ceiling became as black and shiny as a piano. People knew exactly how far up they could stand.`,
      source: 'https://norskfolkemuseum.no/en/finnskogen',
    },
    kingsno: {
      name: 'The king who said no',
      icon: '👑',
      fact: 'On 10 April 1940, the day after Germany attacked, its envoy came to this school. He told King Haakon to make the Nazi [Vidkun Quisling](quisling) prime minister. The king said to his government that he would rather give up his throne. The answer was no.',
      more: `The king, the government and the parliament had left Oslo by train the morning before, just ahead of the soldiers. That evening parliament met in the gym here, and gave the government the power to act alone until it could meet again. That took five years.

The king did not tell his ministers what to do. He said only that he could not appoint this man himself, and that if they wished to accept, he would have to go. They stood by him. The answer was given to the envoy over the telephone.

Elverum was bombed the next day, and much of the town burned down. The king got away through the forest, and later to London. [The occupation](war) lasted until 1945.

The school is still a school. People still come here to say thank you.`,
      source: 'https://elverumfhs.no/en/?p=8786',
    },
  },
  topics: {
    forestfinns: {
      name: 'Forest Finns',
      when: 'From the 1600s',
      text: 'Farmers from the inner parts of Finland who moved west to find new forest. Many settled in Sweden, and from the 1620s they crossed into Norway. The forest along the border is named after them: Finnskogen, the forest of the Finns. The language has gone quiet here, but place names, food and family stories have not. They are one of Norway’s five national minorities.',
      source: 'https://norskfolkemuseum.no/en/finnskogen',
    },
  },
})
