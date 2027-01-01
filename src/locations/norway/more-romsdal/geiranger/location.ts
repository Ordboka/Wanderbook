import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Geirangerfjord',
  kind: 'area',
  tagline: 'Seven sisters, farms you enter by ladder, and a village of about 200 that has very large visitors.',
  coords: [62.1, 7.12],
  was: ['norway/alesund#sisters', 'norway/alesund#ladder', 'norway/alesund#crack'],
  secrets: {
    ladder: {
      name: 'Nobody at home',
      icon: '🪜',
      difficulty: 'medium',
      clue: 'A farm sits on a shelf high above the fjord. The front door is a ladder, and the taxman is due.',
      fact: 'The farm Skageflå lies on a ledge about 250 metres above the Geirangerfjord. At one time the only way up was a ladder. They say that when the tax collector came, the farmer simply pulled it up.',
      more: `It sounds like a mad place for a farm, but there was grass, sunshine, and fish in the fjord below. Skageflå was once among the richest goat farms in the area. Everything else had to be carried up from a boat.

Small children were tied to a rope while the grown-ups worked, so that they could play without going over the edge.

Skageflå was left in 1916, and the last of the ledge farms were given up later in the century. In 1993 the farm had visitors again: [King Harald](harald5) and [Queen Sonja](sonja) celebrated their silver wedding there, with guests, up on the ledge.`,
      source: 'https://en.wikipedia.org/wiki/Skagefl%C3%A5',
    },
    crack: {
      name: 'The mountain with a pulse',
      icon: '📡',
      difficulty: 'hidden',
      clue: 'Far out, high above the big fjord in the north, there is a dark line in the slope, and somebody has put instruments along it.',
      fact: 'The mountain Åkerneset has a crack that grows by a few centimetres a year. One day a part of it will fall into the fjord and send out a huge wave. So it is one of the most closely watched mountains in the world.',
      more: `Lasers, GPS, radar and instruments deep in the rock measure it at all hours. A slope like this moves faster and faster before it lets go. The geologists expect to see that several days ahead, in time to get people up from the shore in Geiranger, Hellesylt and the other villages.

Nobody can say when it will happen. It may not be in our lifetime.

The film The Wave (Bølgen) from 2015 is built on this. In the film the scientists get ten minutes. The real ones have planned for days.`,
      source: 'https://www.nationalgeographic.com/environment/article/akernes-rockslide-tsunami-norway',
    },
    race: {
      name: 'Uphill all the way',
      icon: '🏃',
      difficulty: 'easy',
      clue: 'By the quay some people are warming up. They have not looked behind them yet, at the mountain.',
      fact: 'Every June people run a half marathon from the quay in Geiranger to the top of Dalsnibba. It is 21 kilometres long, starts at the level of the sea, and ends 1,500 metres above it. Almost none of it goes down.',
      more: `The race is called Geiranger – From Fjord to Summit, and has been held since 1994. You can also cycle, or walk. Runners send warm clothes ahead to the finish, because summer often stops somewhere on the way.

The record is just under 1 hour and 27 minutes. It was set in 2019 by [Kílian Jornet](kilian), who does this sort of thing for fun.

The first 16 kilometres follow a road from 1889 that won a gold medal at the World’s Fair in Paris in 1900. It was built for horses, which had the good sense to walk.`,
      source: 'https://en.wikipedia.org/wiki/Geiranger_%E2%80%93_From_Fjord_to_Summit',
    },
    photo: {
      name: 'Hold very still',
      icon: '📷',
      difficulty: 'medium',
      clue: 'A box on three legs is staring at a family in their Sunday best. Only the goat has not been told the rules.',
      fact: 'In July 1869 the British yacht [Nereid](nereid) anchored in Geiranger. The people on board were among the very first tourists here, and there was no hotel to meet them. Their photographs are probably the first ever taken in the village.',
      more: `A photograph took patience in 1869. The plate needed seconds of light, not a blink, so everybody had to stand like a post. Whoever moved became a smudge. We do not know that a goat was involved.

Things went quickly after that. In 1888, 39 tourist ships came in one summer, and within a few years the small farming village had several hotels.

The guests wanted stories to go with the view, and they got them. Hotel people say that this was the time when the waterfalls became Sisters, a Suitor and a Bridal Veil.`,
      source: 'https://thehiddennorth.com/the-history-of-geiranger/',
    },
    hay: {
      name: 'Express delivery',
      icon: '🌾',
      difficulty: 'medium',
      clue: 'Thin lines run from a farm on a ledge down to the water, next to the Sisters. They are not for washing.',
      fact: 'How do you get hay down from a ledge above a fjord? You hang it on a wire and let go. At the farm Knivsflå it flew down to the shore, and was then rowed to the animals in Geiranger. People tell of seven wires.',
      more: `Nobody lived at Knivsflå by then. In 1898 the families had been told to leave, because of the danger of falling rock from the mountain above the houses. But good grass was too precious to waste, and people went on using the fields until the 1960s.

Steep farms all over western Norway had wires like these, for hay, firewood and milk. The hen is our own idea. She regrets it.`,
      source: 'https://extra-velganza.blogspot.com/2012/03/knivsfla-forbidden-place-for.html',
    },
    cars: {
      name: 'Hold on to your hat',
      icon: '🚗',
      difficulty: 'medium',
      clue: 'Behind the big hotel on the hill there is a garage. Somebody in there has been polishing for a hundred years.',
      fact: 'In the 1920s and 30s Geiranger bought big American cars, Cadillacs, Hudsons and Studebakers, to drive tourists up the mountain. The Hotel Union has kept a whole row of them, and they still run.',
      more: `Before the cars there were horses, waiting in a long line at the quay when a ship came in. A car took more people, did not need a rest on the hairpin bends, and made the ladies hold on to their hats.

The oldest are from 1919. Today they live in the hotel’s own garage, and guests can look at them, or be driven around the village in one.`,
      source: 'https://automuseums.info/museum/hotel-union/',
    },
    choc: {
      name: 'A blue surprise',
      icon: '🍫',
      difficulty: 'easy',
      clue: 'It smells good from one of the old red boathouses by the harbour. A gull has noticed as well.',
      fact: 'In an old boathouse by the fjord they do not keep boats, but make chocolate. One kind is filled with [brown cheese](brunost), which most people love. Another has blue cheese in it. People remember that one, too.',
      more: `Bengt Dahlberg from Sweden started Geiranger Sjokolade in 2010. The brown cheese chocolate tastes of salt and caramel, and has won prizes abroad.

The blue one is made with [Kraftkar](kraftkar), a cheese from the same county. Opinions are strong on both sides. The gull would like it to be known that nobody warned him.`,
      source: 'https://www.hanen.no/en/bedrift/geiranger-sjokolade-as/',
    },
    brand: {
      name: 'All or nothing',
      icon: '✒️',
      difficulty: 'hidden',
      clue: 'By a white church at the far end of the fjord, somebody is shouting, and somebody else is writing it all down.',
      fact: 'In the summer of 1862 the writer [Henrik Ibsen](ibsen) came to Hellesylt. The priest there, Ole Barman, is said to have helped inspire his play Brand, about a priest who wants all or nothing, and never gives in.',
      more: `Ibsen was 34, poor and not yet famous. He had been given money to walk through the fjords and write down old folk tales. He came home with something else: a head full of steep mountains, dark parsonages and stubborn people.

[Brand](brandplay) came out in 1866 and was his breakthrough. It is not said whether the priest was pleased.

The church was brand new when he saw it. It is still there.`,
      source: 'https://en.wikipedia.org/wiki/Sunnylven_Church',
    },
  },
  sights: {
    sisters: {
      name: 'The Seven Sisters',
      icon: '💐',
      at: [-0.35, -1.95, 2.9],
      size: [2.2, 2.2],
      fact: 'In the Geirangerfjord seven waterfalls run side by side: the Seven Sisters. The fall across the fjord is called the Suitor. The story goes that he proposed to all seven, got seven refusals, and took to drink.',
      more: `Look at the Suitor from a boat and you may see why. The water splits around a rock, and the shape left in the middle looks very much like a bottle.

The longest free fall of the Sisters is about 250 metres. They are at their best in May and June, when the snow is melting in the mountains. In a dry autumn some of the sisters are not at home.

The fjord has been a UNESCO [World Heritage Site](heritage) since 2005, together with the [Nærøyfjord](naeroyfjord) further south.`,
      source: 'https://en.wikipedia.org/wiki/Seven_Sisters_Waterfall,_Norway',
    },
    village: {
      name: 'Geiranger and its big guests',
      icon: '🛳️',
      at: [9.25, -1.95, 1.15],
      size: [2.3, 1.2],
      fact: 'About 200 people live in Geiranger. In 2019 some 400,000 came by cruise ship. The limit is now 6,000 of them a day, and many walk ashore on the [SeaWalk](seawalk), a floating pier that folds out like an arm.',
      more: `It is good business and hard on the air: between walls this steep, smoke has nowhere to go. So Norway decided that ships in its [World Heritage](heritage) fjords must stop using oil and gas.

Since January 2026 the rule has applied to passenger ships under 10,000 tonnes, which means ferries and sightseeing boats. They run on batteries, for example, or on biogas. The really big ships have until 2032 to learn it.

In winter the ships stay away, the hotels go quiet, and people here have the fjord to themselves.`,
      source: 'https://maritime-executive.com/article/norway-adopts-zero-emissions-requirements-for-fjords',
    },
    eagleroad: {
      name: 'Ørnevegen, the Eagle Road',
      icon: '🦅',
      at: [7.1, -5.1, 2.75],
      size: [2.2, 3.2],
      fact: 'Eleven hairpin bends climb from the fjord to 620 metres. Before the road opened in September 1955, snow on the mountain cut Geiranger off by land every winter. The top has always belonged to the eagles, hence the name.',
      more: `The road through the mountains in the south is still closed all winter. This one is kept open, so it is the way to school, to the shops and to the doctor.

At the highest bend, Ørnesvingen, there is a platform with a small waterfall of its own. The water runs over the edge behind a plate of glass. You look straight down on the fjord, the Seven Sisters and the farm on the ledge.

Drivers of long vehicles have been seen to go rather quiet on the way down.`,
      source: 'https://www.nasjonaleturistveger.no/en/routes/geiranger--trollstigen/ornesvingen/',
    },
    dalsnibba: {
      name: 'Dalsnibba, winter in July',
      icon: '🥶',
      at: [15.75, 9.1, 4.1],
      size: [2.6, 2.6],
      fact: 'You can drive to the top of Dalsnibba, 1,500 metres up, and see the fjord as a small blue corner far below. It is often ten degrees colder than at the quay, and many people get off the bus in shorts.',
      more: `As a rule of thumb the air gets more than half a degree colder for every hundred metres you climb. At the quay you can eat an ice cream while others have a snowball fight at the top, with the same fjord in both pictures.

The platform at the edge is called Geiranger Skywalk. The floor is an iron grid, so you can look between your shoes, if you want to.

The last stretch is a toll road. It is open from about May to October, once the snowploughs have dug it out.`,
      source: 'https://www.lifeinnorway.net/geiranger-skywalk/',
    },
    storseter: {
      name: 'Storseterfossen, from behind',
      icon: '💦',
      at: [13.05, -1.55, 2.75],
      size: [1.9, 1.5],
      fact: 'Most waterfalls are looked at from the front. At Storseterfossen the path goes in behind the water, on a shelf in the rock, and you see the valley through a thundering curtain. Nobody comes out quite dry.',
      more: `The river runs out over an edge of hard rock, and there is room to walk underneath. A railing helps, since the stones are wet.

The walk begins at the mountain farm Vesterås, where you can still see hay drying in summer, and takes about an hour each way, most of it on stone steps. The whole trail along the river, from the village and up, is called Fosseråsa, “the waterfall walk”.`,
      source: 'https://www.fjordnorway.com/en/see-and-do/hike-to-storseterfossen-waterfall',
    },
    hellesylt: {
      name: 'Hellesylt, a waterfall for a high street',
      icon: '🌉',
      at: [-20.1, 1.9, 1.5],
      size: [2.2, 2.2],
      fact: 'In Hellesylt the waterfall does not hang on a mountain somewhere. It crashes straight through the middle of the village and cuts it in two. You can hear it long before you see it, and people talk a little louder here.',
      more: `The fall is only about 20 metres high, but very wide and very busy, most of all in May and June when the snow melts. Two old bridges cross it: the upper one, Høge bru, is from 1907, and the lower from 1902.

The ferry to Geiranger leaves from the quay below. It takes about an hour, and passes the Seven Sisters and the farms on the ledges on the way.`,
      source: 'https://www.lifeinnorway.net/hellesylt-norway',
    },
  },
  topics: {
    heritage: {
      name: 'The West Norwegian Fjords',
      when: 'World Heritage since 2005',
      text: 'UNESCO, the culture organisation of the United Nations, keeps a list of places that matter to the whole world. The Geirangerfjord and the Nærøyfjord are on it because they are among the longest, deepest and most beautiful fjords there are, and because you can still see how they were made. A glacier dug out the valley in the ice ages, and the sea came in when the ice left. The mountains, the falls and the old farms are all part of it.',
      source: 'https://whc.unesco.org/en/list/1195/',
    },
    seawalk: {
      name: 'The SeaWalk',
      when: 'A pier with elbows, since 2013',
      text: 'Big ships cannot come close to the shore in Geiranger, and a large concrete quay would have spoiled the view. The SeaWalk is a floating pier, 236 metres long, in several parts. When a ship drops anchor, the pier unfolds until it reaches the side, and the passengers walk ashore. When they have gone home it is folded up along the shore. Before that, small boats went back and forth all day, and they still help when several ships come at once.',
      source: 'https://www.cruiseandferry.net/articles/seawalk-pier-for-geiranger',
    },
    kilian: {
      name: 'Kílian Jornet',
      when: 'Mountain runner, born 1987',
      text: 'He grew up in a mountain hut in Catalonia, in Spain, where his father was the keeper, and has become one of the greatest mountain runners ever. In 2017 he went to the top of Mount Everest twice in one week, without extra oxygen. He now lives with his family in this part of Norway, in Romsdalen, because of the mountains.',
      source: 'https://en.wikipedia.org/wiki/K%C3%ADlian_Jornet_Burgada',
    },
    nereid: {
      name: 'The people on the Nereid',
      when: 'Visitors from England, 1869',
      text: 'The yacht belonged to Edward Backhouse, from a banking family in the north of England. He was a Quaker: a member of a Christian movement known for plain living and for being against war and slavery. The party walked around the valley, studied plants and took photographs. People in Geiranger had never seen anybody come this far just to look. They looked back.',
      source: 'https://thehiddennorth.com/the-history-of-geiranger/',
    },
    kraftkar: {
      name: 'Kraftkar',
      when: 'A blue cheese from Tingvoll',
      text: 'It is made of cow’s milk with extra cream, by a family dairy at Torjulvågen in Tingvoll, further north in the county. In 2016 it was named the best cheese in the world at the World Cheese Awards. The name means “strong fellow”, after Tore Nordbø, a farmhand who in the local stories was as big and strong as a giant. The cheese is quite strong as well.',
      source: 'https://en.wikipedia.org/wiki/Kraftkar',
    },
    brandplay: {
      name: 'Brand',
      when: 'Play by Henrik Ibsen, 1866',
      text: 'Brand is a priest who hates everything half-hearted. His motto is “all or nothing”, and he asks it of everybody, himself first. It costs him nearly all he loves. Ibsen meant it to be read, not played, but readers in all of Scandinavia argued about it, and the poor writer was suddenly famous. The year after came Peer Gynt, about a man who is the exact opposite.',
      source: 'https://en.wikipedia.org/wiki/Brand_(play)',
    },
  },
})
