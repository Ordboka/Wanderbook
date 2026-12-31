import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Molde',
  kind: 'city',
  tagline: 'A town of roses and jazz, with 222 mountains to look at across the fjord.',
  coords: [62.7375, 7.16],
  was: ['norway/alesund#jazz'],
  secrets: {
    jazz: {
      name: 'Blue notes, red roses',
      icon: '🎺',
      difficulty: 'easy',
      clue: 'On the quay below the market square, three people on a stage are waiting for somebody to say “one, two, three, four”.',
      fact: 'In 1961 the jazz club in the small town of Molde held a festival. It has become one of the oldest jazz festivals in the world, and for a week every July a quiet fjord town stays up far too late.',
      more: `The club called itself Storyville, after a part of New Orleans. Among festivals that have never taken a break, only the one in Monterey in California is said to be older.

Many of the great names of jazz have played here, and quite a few who are not jazz at all: Leonard Cohen drew 10,000 people in 2009. In 2024 about 60,000 came during the week, to a town with room for far fewer.

If you have no ticket, find a seat on the stairs of Plassen, the white building by the square. It was drawn like a sheet of folded paper, and its steps climb up over the roof, so that the house of jazz is also the best place to sit outside it.`,
      source: 'https://snl.no/Moldejazz',
    },
    maiden: {
      name: 'The Rose Maiden',
      icon: '🌹',
      difficulty: 'easy',
      clue: 'By the town hall somebody made of bronze has her arms full, and wet feet.',
      fact: 'Rosepiken, the Rose Maiden, stands in a dancing fountain by the town hall with her arms full of roses. She is by the sculptor Ragnhild Butenschøn, who mostly made art for churches, and she was a gift to the town in 1971.',
      more: `She has company. Down on the quay stands a boy of bronze with a jazz musician’s job to do, called Jazzgutten, the Jazz Boy.

Molde even has a rose of its own, Molderosen. It was lost for a while, and then found again in a garden.`,
      source: 'https://fjordnorway.com/en/inspiration/the-city-of-roses',
    },
    plug: {
      name: 'Lunch break for a ferry',
      icon: '🔌',
      difficulty: 'medium',
      clue: 'The ship at the quay in the east has not run out of coffee. It has run out of something else.',
      fact: 'The ferries across the fjord to Vestnes run on batteries. They charge at the quay while the cars drive on and off, and then slip away with hardly a sound. The crossing takes a little over half an hour.',
      more: `Norway has so many fjords that ferries are simply a part of the road. This one belongs to the E39, which runs along the whole west coast, from Trondheim to Kristiansand.

The newest boats on the line are almost 109 metres long and take 120 cars. They have the same shape at both ends, so they never need to turn round. The driver at the back on the way out is at the front on the way home.

One of the older ferries used to run on natural gas. In 2022 it got batteries instead of a pension.`,
      source: 'https://www.bairdmaritime.com/amp/story/passenger/ro-pax/vessel-review-vestrefjord-turkish-built-electric-ferry-for-norways-boreal',
    },
    merz: {
      name: 'The artist in the potato shed',
      icon: '✂️',
      difficulty: 'medium',
      clue: 'On the long island in front of the town stands a stone hut where nothing is thrown away.',
      fact: 'In the 1930s the German artist [Kurt Schwitters](schwitters) spent his summers in a tiny stone hut on the island Hjertøya. He covered the walls with scraps: adverts, ferry timetables, bits of wood. It became a picture you could live in.',
      more: `The Nazis had put his work on show as “degenerate”, a word for art they wanted to destroy. In 1937 he left Germany for good, and came to the country he had been visiting on holiday. In 1940 the war caught up with him here too, and he fled on to Britain.

Schwitters called all his art Merz. The word is the end of “Kommerz”, on a scrap of paper about a bank that he had cut up for a picture.

The hut stood empty for decades, while damp and mice added ideas of their own. What was left has been taken apart, saved and put together again at the museum in town. It is the only one of his rooms like this that was not lost altogether.`,
      source: 'https://factumfoundation.org/our-projects/facsimiles/facsimile-of-the-hjertoya-schwittershytta/',
    },
    birch: {
      name: 'The King’s Birch',
      icon: '🌳',
      difficulty: 'medium',
      clue: 'On the west side of town a single white trunk stands on a lawn, with a stone beside it.',
      fact: 'In late April 1940 German planes bombed Molde to catch the king. [Haakon VII](haakon) and his son Olav took shelter under a birch here, and a photographer was with them. The picture went round the world and said: we have not given up.',
      more: `For one week that April, Molde was in practice the capital of Norway. The king, the crown prince and the government had been chased here from Oslo. About two thirds of the town was destroyed. On the evening of 29 April they left by ship for the north, and in June for London, where they stayed until the war was over.

The photographer was Per Bratland.

The tree has had a hard life. Vandals destroyed it in 1981. King Olav, who had stood under the first one, planted a new birch in 1982. A storm took that one at New Year 1992. The tree you see is the third, planted by King Harald, Olav’s son. Next to it is a small grove for peace.`,
      source: 'https://en.wikipedia.org/wiki/Kongebj%C3%B8rka',
    },
    whale: {
      name: 'The most helpful whale',
      icon: '🐳',
      difficulty: 'medium',
      clue: 'A barrel floats off the quay, and somebody large is taking an interest in it.',
      fact: 'The town’s coat of arms shows a whale chasing herring into a barrel. It dates from 1742, just after a famine. The whales came into the fjord behind the herring, so when people saw one blow, they knew that food was on its way.',
      more: `Molde never hunted whales. Here the whale was on the right side: many believed that it had been sent to drive the fish in towards the shore.

1742 was the year Molde became a proper town, with the right to trade. The barrel suits it well, since salted herring went out in barrels, and timber was the other thing the town lived on.

The artist seems to have worked from hearsay. The whale in the arms is a big one with a spout, not one of the small, quick kinds that really follow the herring.`,
      source: 'https://en.wikipedia.org/wiki/History_of_Molde',
    },
    ladysea: {
      name: 'The Lady from the Sea',
      icon: '🌊',
      difficulty: 'hidden',
      clue: 'On a small beach in the west, a man in a tall hat is pretending not to listen.',
      fact: '[Henrik Ibsen](ibsen) spent much of the summer of 1885 in Molde. It is said that he heard two stories here: about a wife lured away by a stranger’s eyes, and a sailor who came home after everyone thought him dead. They became a play.',
      more: `In The Lady from the Sea, Ellida lives in a small town by a fjord and is married to a kind doctor. Every day she swims in the sea and longs for something she cannot name. Then a sailor she once made a promise to comes back to fetch her.

She does not go with him. But she can only choose to stay when her husband says that she is free to leave.

Ibsen had lived abroad for years, and had written home that it was the sea he missed most. The play came out in 1888. The one before it, Rosmersholm, also has pieces of Molde in it.`,
      source: 'https://hf.uio.no/is/english/services/virtual-ibsen-centre/on-ibsen-s-work/fh',
    },
    warmwind: {
      name: 'Summer drops in',
      icon: '🌡️',
      difficulty: 'hidden',
      clue: 'High above the houses in the east lies a garden that has not noticed what month it is.',
      fact: 'In the middle of winter Molde can suddenly have more than 10 degrees, some days over 15. A wind from the south drops its rain on the mountains, and gets warmer and drier on the way down. It is called a [foehn](foehn).',
      more: `Mountains in the way of the wind are not all bad. They also keep the coldest air from the inland away, and the sea outside never freezes.

One day in October 2005 it was 25.6 degrees in Molde, more than anybody has measured in Norway in that month. It is still wise to own a raincoat: the town gets more than one and a half metres of rain in a normal year.

Neighbours further in along the fjords have it even warmer. In January 2020 it was 19 degrees in Sunndalsøra, in the dark.`,
      source: 'https://en.wikipedia.org/wiki/Molde_(town)',
    },
  },
  sights: {
    varden: {
      name: 'Varden and the 222 peaks',
      icon: '⛰️',
      fact: 'From Varden, 407 metres above the town, you can see the Molde panorama: 222 mountain tops, side by side across the fjord. Somebody has counted. Most are over 1,000 metres high, and many keep some snow all summer.',
      more: `They stand between 15 and 40 kilometres away, to the south-west, south and south-east. To fit them all on this small table they have moved closer.

You can drive up in ten minutes, or walk for about an hour through the forest. At the top is Vardestua, a café that is open in the warm half of the year, and a table that tells you which peak is which.

Tourists have come for this view for more than 150 years. On a grey day they get zero peaks and a waffle. A local will tell you that this is also Molde.`,
      source: 'https://en.wikipedia.org/wiki/Molde_panorama',
    },
    roses: {
      name: 'The town hall with a garden on its head',
      icon: '🥀',
      fact: 'The biggest rose garden in Molde, the “Town of Roses”, is on the roof of the town hall. A brochure for English cruise tourists used the name in 1913. Roses do well here, though this is as far north as the middle of Alaska.',
      more: `Mountains shelter the town from the cold winds, and the sea keeps the winters mild. When rich tourists began to arrive by ship in the 1800s, they found wooden houses, big hotels and gardens in bloom. The German emperor came again and again, and called Molde “the Nice of the North”, after the seaside town in France.

A fire in 1916 took a third of the town, and the bombs in 1940 took most of the rest. That is why the centre looks younger than the story.

The roses were planted again. The town hall of concrete and golden glass is from 1966. From mid June to the end of August the roof is in bloom, and anybody can walk up and smell it.`,
      source: 'https://fjordnorway.com/en/inspiration/the-city-of-roses',
      at: [-0.1, 6.8, 1.35],
      size: [1.3, 0.9],
    },
    cathedral: {
      name: 'Molde Cathedral',
      icon: '⛪',
      fact: 'The white cathedral from 1957 keeps its tower at arm’s length: it stands on its own, 50 metres high, with 26 bells that play tunes. Inside hangs a painting that somebody rescued from the last church as it burned in 1940.',
      more: `It is at least the third church on this hill, and the others had bad luck. One burned down on Norway’s national day in 1885, possibly after a clumsy shot from the cannon that was fired in celebration. The next was hit in the bombing of April 1940. Only a wooden cross and the painting over the altar were saved: the women who come to the grave on Easter morning, by Axel Ender.

The architect Finn Bryn then built in concrete. It looks like an old church that has been told to keep things simple. High on the west wall is a round window with the star of Bethlehem.

In 1983 it became a cathedral, when Møre got a bishop of its own.`,
      source: 'https://no.wikipedia.org/wiki/Molde_domkirke',
      at: [-2, 6.6, 2],
      size: [2.4, 1],
    },
    stadium: {
      name: 'Aker Stadion',
      icon: '⚽',
      fact: 'Molde’s football ground stands right at the water’s edge, a gift from two local men who had made a fortune. In 1998 it held 13,308 people for one match: a good half of everybody in the town.',
      more: `The two were Kjell Inge Røkke and Bjørn Rune Gjelsten. Røkke began as a fisherman, bought trawlers, and became one of the richest people in Norway. People call the stadium Røkkeløkka, “Røkke’s paddock”.

The club is from 1911 and had come second in the league several times. In 2011, when it turned 100, it won for the first time. The coach was new to the job: [Ole Gunnar Solskjær](solskjaer), who had played here as a young man.

There are bigger stadiums in Europe. There are not many where the visiting fans stop singing to look at the view.`,
      source: 'https://en.wikipedia.org/wiki/Aker_Stadion',
    },
    seilet: {
      name: 'Seilet, the Sail',
      icon: '⛵',
      fact: 'The tallest building in town is a hotel shaped like a sail, 15 floors high. It opened in 2002, and much of it stands on piles in the fjord. So far it has not gone anywhere.',
      more: `The architect was Kjell Kosberg, who had just finished the football stadium next door. Molde had long lived from the sea, so a sail made sense, though it took people some time to get used to such a big one in such a low town.

Built on to the hotel is Bjørnsonhuset, a hall for concerts and conferences. It is named after [Bjørnstjerne Bjørnson](bjornson), who went to school in Molde, and later won the Nobel Prize in Literature.`,
      source: 'https://no.wikipedia.org/wiki/Scandic_Seilet',
    },
    museum: {
      name: 'Romsdalsmuseet, the houses that moved',
      icon: '🪵',
      fact: 'None of the old farmhouses in this park grew up here. They were taken apart in the valleys, log by log, and put up again on the hill. A log house is a kit: number the logs, and you can move it.',
      more: `The museum was founded in 1912 and looks after more than 100 buildings around the district. In the park are farmhouses, barns and storehouses, and a street of town houses with picket fences and roses. It shows what Molde looked like before the fires.

The logs are cut to grip each other at the corners. There is hardly a nail in the walls. When a family built a new house, they often sold the old one, and it moved to another farm.

The sharp wooden building at the edge is Krona, from 2016. Inside is a workshop where they sew the [bunad](bunad) of Romsdal, and the hut of an [unusual summer guest](schwitters). The museum has had a folk dance group since 1928.`,
      source: 'https://www.romsdalsmuseet.no/en/visit-us/molde-2',
    },
  },
  topics: {
    schwitters: {
      name: 'Kurt Schwitters',
      when: 'Artist, 1887–1948',
      text: 'A German who made pictures from tram tickets, wrappers and broken toys, and poems from sounds that mean nothing. He also filled whole rooms with angles, caves and found things. Artists have borrowed his ideas ever since. He spent summers near Molde in the 1930s and lived in Norway from 1937, as a refugee. When Germany attacked in 1940 he fled again, to Britain, where he died with hardly anyone knowing who he was.',
      source: 'https://en.wikipedia.org/wiki/Kurt_Schwitters',
    },
    haakon: {
      name: 'King Haakon VII',
      when: 'King of Norway, 1905–1957',
      text: 'A Danish prince who was asked to be king when Norway left the union with Sweden in 1905. He said yes only after the people had voted. In April 1940 the Germans demanded that he appoint their man as head of government. He told his ministers that he would rather step down, and they stood by him. From London he became the voice of a free Norway, and his H7 was painted on walls at night.',
      source: 'https://en.wikipedia.org/wiki/Haakon_VII',
    },
    solskjaer: {
      name: 'Ole Gunnar Solskjær',
      when: 'Footballer and coach, born 1973',
      text: 'A quiet striker from Kristiansund, the next town up the coast. Molde sold him to Manchester United in 1996. In the final of the Champions League in 1999 he came on as a substitute and scored the winning goal in the last minutes. As a coach he led Molde to its first two league titles, in 2011 and 2012, and later he went back to manage Manchester United.',
      source: 'https://en.wikipedia.org/wiki/Ole_Gunnar_Solskj%C3%A6r',
    },
    foehn: {
      name: 'Foehn',
      when: 'A warm wind from the mountains',
      text: 'When wet air climbs a mountain it cools slowly, because making rain gives off heat. On the other side it is dry, and warms up faster on the way down than it cooled on the way up. So the same wind can be cold and wet on one side, and warm and dry on the other. The name comes from the Alps. Children here have another word for it: the end of sledging.',
      source: 'https://en.wikipedia.org/wiki/Foehn_wind',
    },
    bunad: {
      name: 'Bunad',
      when: 'Norwegian festive dress',
      text: 'A costume of wool, embroidery and silver, based on what people in one district wore long ago. It is used on 17 May, the national day, at weddings and at confirmations. There are several hundred kinds, and people can tell from the embroidery where your family comes from. Many get theirs as teenagers and let it out for the rest of their lives.',
      source: 'https://en.wikipedia.org/wiki/Bunad',
    },
  },
})
