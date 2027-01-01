import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Lysefjord',
  kind: 'area',
  tagline: 'Forty kilometres of deep water between bare cliffs. People walk for hours to sit on the edge of one, and queue to stand on a stone above the other.',
  coords: [59.02, 6.33],
  was: ['norway/stavanger#pulpit', 'norway/stavanger#boulder', 'norway/stavanger#stairs', 'norway/stavanger#cinema'],
  secrets: {
    cave: {
      name: 'Nobody home',
      icon: '🏴‍☠️',
      difficulty: 'easy',
      clue: 'In a cave by the water three people are having coffee. Watch what happens when a certain boat comes by.',
      fact: 'This cave is called Fantahålå. The story goes that poor travelling people hid here from the sheriff. From the fjord he could see a hole in the rock, and nobody in it.',
      more: `“Hålå” is a hole. “Fant” was an old and not very kind word for people without a farm or a fixed home, who went from place to place and lived from trading, mending pots and odd jobs. The law was hard on them.

How much of the story is true is hard to say, since the point of a hiding place is that nobody writes it down.

Today the sightseeing boats steer right into the opening, so that everybody can have a look. It is no longer a good place to hide.`,
      source: 'https://www.fjordnorway.com/no/se-og-gjore/fjordcruise-lysefjorden-og-preikestolen',
    },
    cinema: {
      name: 'Hold on to your popcorn',
      icon: '🍿',
      difficulty: 'medium',
      clue: 'After dark, somebody has put up a white sheet in a very unlikely place.',
      fact: 'In Mission: Impossible – Fallout, Tom Cruise hangs from the edge of Preikestolen. On 1 August 2018 about 2,000 people hiked up here to watch the film where it was made. In the film the cliff is supposed to be in Kashmir.',
      more: `The film crew worked on the cliff for about a week in November 2017. Helicopters may not land on Preikestolen, so the equipment was lowered from the air.

The audience had it simpler and harder: they walked, around two hours each way, and went home by torchlight. All the tickets had gone in ten minutes. Tom Cruise was not there, but wrote that he wished he could have made it.`,
      source: 'https://preikestolen365.com/mission-impossible-fallout/',
    },
    hugo: {
      name: 'The poet who never came',
      icon: '✒️',
      difficulty: 'medium',
      clue: 'On a small rock in the middle of the fjord somebody is writing, under a perfectly blue sky. His hair is about to stand on end.',
      fact: 'In a novel from 1866 [Victor Hugo](hugo) called the Lysefjord “the most terrible” of all such places in the sea. Lightning shoots from one cliff to the other, he wrote, under a clear sky. And no ship ever ventures in. There is a ferry.',
      more: `The book is The Toilers of the Sea, about a man on the island of Guernsey who fights storms, rocks and an octopus. The fjord is only in it for a moment, as an example of how strange nature can be.

He writes of a street of water between two walls, with endless wind and no sun. As far as anybody knows, he had not seen it.

He was right about the walls. People who live here report that there is sun, and that the timetable is mostly kept.`,
      source: 'https://gutenberg.org/cache/epub/32338/pg32338-images.html',
    },
    stairs: {
      name: 'Just a few more steps',
      icon: '🪜',
      difficulty: 'hidden',
      clue: 'Somebody by the fjord is resting on a staircase. They have not got very far.',
      fact: 'At Flørli, a village with no road, a wooden staircase climbs straight up from the Lysefjord: 4,444 steps, 740 metres. It is said to be the longest wooden staircase in the world. It was not built for the view.',
      more: `The steps follow the big pipe that once brought water down the mountain to a power station by the fjord. Somebody had to look after the pipe, and that person needed stairs.

The old power station is now a café and gallery. You arrive by boat. People are asked not to walk down the staircase, so once you have started there is really only one way to go. The path back is longer and kinder to the knees.`,
      source: 'https://www.visitnorway.com/listings/fl%C3%B8rli-powerstation-and-the-fl%C3%B8rli-stairs/238296/',
    },
  },
  sights: {
    pulpit: {
      name: 'Preikestolen, the Pulpit Rock',
      icon: '⛰️',
      fact: 'A flat square of rock, about 25 by 25 metres, that ends in the air 604 metres above the Lysefjord. Ice made it around 10,000 years ago: water froze in the cracks, and the cliff on three sides broke off and fell.',
      more: `The [Lysefjord](lysefjord) was carved by a glacier. When the ice disappeared, frost kept working in the rock for many winters. Three big cracks gave way, and what was left standing looked like the pulpit a priest preaches from. That is the meaning of the name.

There is another crack, across the top, right where you walk. Geologists have examined it and say that the rock will stay where it is for the foreseeable future.

There is no fence. The hike takes about two hours each way. Most people walk the last few metres on their stomachs, to look over the edge.`,
      source: 'https://en.wikipedia.org/wiki/Preikestolen',
    },
    boulder: {
      name: 'Kjeragbolten',
      icon: '🪨',
      fact: 'Kjeragbolten is a boulder of about five cubic metres, wedged in a crack 984 metres above the Lysefjord. There is no fence. On busy days people wait an hour for their turn to stand on it.',
      more: `“Bolten” simply means the bolt, and Kjerag is the mountain. A glacier carried the stone here during the Ice Age and left it in the crack when the ice melted. It has not moved since, whatever your knees may tell you.

The walk there takes most of a day, up and down over bare rock with chains to hold on to. Nobody checks your ticket at the end. If you decide that the boulder looks nice from the side, you are in good company.`,
      source: 'https://en.wikipedia.org/wiki/Kjeragbolten',
    },
    road: {
      name: 'Lysevegen, the road with 27 bends',
      icon: '🚗',
      fact: 'From Lysebotn, the village at the end of the fjord, a narrow road climbs about 900 metres in 27 hairpin bends. One of them is inside a tunnel. It opened in 1984, and in winter it disappears under the snow.',
      more: `The road was built for the power station down in Lysebotn, which hides inside the mountain. Before that you came by boat.

It is one lane wide, with places to pass. If you meet a camper van, one of you will learn to drive backwards. The tunnel is 1.1 kilometres long and turns round in the dark, so you come out facing the other way and with a new opinion of the engineers.

Cyclists ride up it for fun. At the top there is a café with a view of what they have done.`,
      source: 'https://en.wikipedia.org/wiki/Lysebotn',
    },
    landa: {
      name: 'Landa, the village that stayed',
      icon: '🛖',
      fact: 'On this field by the mouth of the fjord people lived for about 2,000 years without a break, from the Bronze Age to around AD 600. Archaeologists have found traces of more than 250 houses. Three of them have been built again.',
      more: `The houses were long and low, with people at one end and animals at the other, which was the central heating. A timber house stands for a generation or two. Then the posts rot, and you build the next one beside it.

That is how there came to be 250. What is left are dark round marks in the soil, one for each post, and somebody patient enough to count them.

Why everybody left, after all that time, nobody knows for certain.`,
      source: 'https://lokalhistoriewiki.no/wiki/Forsandlandsbyen',
    },
  },
  topics: {
    lysefjord: {
      name: 'The Lysefjord',
      when: 'About 40 kilometres of deep water',
      text: 'The name means “the light fjord”, perhaps after its pale granite walls. A glacier dug it out, and at its deepest it is over 400 metres to the bottom. Preikestolen hangs over the outer part, and Kjerag stands at the inner end.',
      source: 'https://en.wikipedia.org/wiki/Lysefjord',
      coords: [59.03, 6.35],
      across: 140,
      area: true,
    },
    hugo: {
      name: 'Victor Hugo',
      when: 'French writer, 1802–1885',
      text: 'He wrote Les Misérables and The Hunchback of Notre-Dame. When he quarrelled with the emperor of France he had to leave the country, and spent about 15 years on the island of Guernsey in the English Channel. There he wrote about the sea and everything terrible in it, standing at a high desk with a view.',
      source: 'https://en.wikipedia.org/wiki/Victor_Hugo',
    },
  },
})
