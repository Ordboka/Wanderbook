import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Sweden',
  kind: 'country',
  within: 'europe',
  code: 'SE',
  tagline: 'Red cottages, more lakes than anybody has time for, and a good deal of forest in between. Every county has a page of its own, from the reindeer in the north to the yellow fields in the south.',
  coords: [59.6, 15.4],
  secrets: {
    dagenh: {
      name: 'Everybody change sides',
      icon: '↔️',
      difficulty: 'easy',
      clue: 'On a quiet road in the south of Dalarna, the traffic cannot quite make up its mind.',
      fact: 'Swedes drove on the left until Sunday 3 September 1967. At ten to five that morning every vehicle on the road had to stop, move carefully to the right-hand side, and wait. At five o’clock they were allowed to go on.',
      more: `The day is called Dagen H, H for “höger”, right. The neighbours already drove on the right, and more than nine in ten Swedish cars were built for it, with the wheel on the left. But people had been asked in 1955, and 83 per cent had said no.

So the government spent four years getting them used to it. The H was printed on milk cartons and underwear, drivers were given gloves in two colours to tell their hands apart, and television held a contest for the best song. The winner was “Håll dig till höger, Svensson”: keep to the right, Svensson.

It went well. Everybody drove so carefully that there were fewer accidents than usual for a while.`,
      source: 'https://en.wikipedia.org/wiki/Dagen_H',
    },
    number: {
      name: 'Call a Swede',
      icon: '☎️',
      difficulty: 'medium',
      clue: 'A telephone is ringing in the forest north-west of Siljan. Any Swede will do.',
      fact: 'In 2016 Sweden got a telephone number of its own. Whoever rang it was put through to an ordinary Swede, picked at random, to talk about whatever they liked. Nearly 200,000 calls came in.',
      more: `“You are calling Sweden,” a voice said. “You will soon be connected to a random Swede somewhere in Sweden.” Anybody in the country could sign up to answer, and nobody told them what to say.

The tourist association thought of it, to mark 250 years since Sweden stopped censoring the press. Most of the calls came from the United States, Turkey and Britain.`,
      source: 'https://en.wikipedia.org/wiki/The_Swedish_Number',
    },
    lucia: {
      name: 'Breakfast by candlelight',
      icon: '🕯️',
      difficulty: 'easy',
      clue: 'South of the great lake Vänern somebody is fast asleep. It is 13 December, so not for long.',
      fact: 'On the dark morning of 13 December, Swedes are woken by song: Lucia, in white with candles in her hair, brings coffee and saffron buns. The oldest one known came to a manor here in the west in 1764, with angel wings.',
      more: `Saint Lucia was from Sicily, and the song is about the harbour of Naples. The night, though, was very Swedish. In the old calendar it was the longest of the year, and people stayed up to guard their farm against whatever was about in the dark.

It was a custom of the west until a Stockholm newspaper held a competition for the best Lucia in the 1920s. Now every school, hospital and office has one, with a whole train behind her: girls with candles, boys in pointed hats with stars, and here and there a gingerbread man. The candles are mostly electric these days. Mothers are glad.`,
      source: 'https://www.nordiskamuseet.se/en/traditions-celebrations/lucia/',
    },
    coffee: {
      name: 'The coffee experiment',
      icon: '☕',
      difficulty: 'medium',
      clue: 'In the snow north of Stockholm two brothers are drinking from two pots, on the king’s orders. Give them time.',
      fact: 'King Gustav III was sure that coffee kills. So, the story goes, he had two twins spared from execution: one had to drink three pots of coffee a day, the other three of tea. Two doctors watched. The doctors died first.',
      more: `Then the king died, and only after that one of the brothers: the tea drinker, at 83. Nobody knows how old the other one got. Historians are not sure that it happened at all, but it has been told in Sweden ever since, usually over coffee.

The bans were real enough. Between 1756 and 1823 coffee was forbidden five times, and people who were caught lost their cups and saucers. It did not help. Swedes are now among the biggest coffee drinkers in the world, and have a word, “fika”, for stopping work to have some.`,
      source: 'https://en.wikipedia.org/wiki/Gustav_III_of_Sweden%27s_coffee_experiment',
    },
  },
  sights: {
    islands: {
      name: 'More islands than anybody',
      icon: '🏝️',
      fact: 'Sweden has 267,570 islands, more than any other country is known to have. Fewer than a thousand of them have somebody living there all year.',
      more: `Somebody really counted, on the maps of the land survey, in 2013. Anything with water all around it is an island, in the sea or in a lake. Most of them are not here off Stockholm but up in Norrbotten, in the lakes and rivers of the far north.

About 8,000 have a building on them, and that is often a red cottage with a jetty that is full in July and empty in November. Counted this way more than half of the people around Stockholm live on an island too, though many of them have never thought about it.`,
      source: 'https://scb.se/en/finding-statistics/statistics-by-subject-area/housing-construction-and-building/land-use/land-use-in-proximity-to-shoreline/pong/statistical-news/coast-shores-and-islands-in-sweden-2013',
    },
  },
  topics: {
    vasa: {
      name: 'Gustav Vasa',
      when: 'King of Sweden, 1523–1560',
      text: 'A young nobleman who escaped from captivity in Denmark, raised an army among the farmers of Dalarna, and threw the Danish king out of Sweden. He was elected king on 6 June 1523, and that date is now Sweden’s national day.',
      source: 'https://en.wikipedia.org/wiki/Gustav_Vasa',
    },
  },
})
