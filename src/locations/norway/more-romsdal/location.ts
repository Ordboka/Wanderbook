import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Møre & Romsdal',
  kind: 'area',
  tagline: 'Three towns that never quite agree, more mountains than anybody has counted, and a road that hops across the ocean.',
  coords: [62.24, 6.72],
  was: ['norway/alesund#puffin', 'norway/alesund#xbow', 'norway/alesund#atlantic'],
  secrets: {
    puffin: {
      name: 'Not a fish',
      icon: '🪙',
      difficulty: 'easy',
      clue: 'On the bird island in the south-west, somebody with an orange beak keeps going down for more.',
      fact: 'The Dutch ship Akerendam sank off the bird island of [Runde](runde) in 1725, on her first voyage. In 1972 three sports divers looked under the waves there and found about 57,000 gold and silver coins.',
      more: `The ship was on her way to Batavia, now Jakarta in Indonesia, with money to buy spices and other goods. She was caught in a storm in March, and nobody on board survived.

The divers were two Swedes and a Norwegian. They kept about two thirds of the treasure. The rest was shared between the Norwegian and the Dutch state.

Most visitors come to Runde for the birds. The puffins arrive in April to nest in burrows in the steep grass, and fly in from the sea in the evening. Like many seabirds they have become fewer, and nobody may walk in their nesting areas in the breeding season. In winter they are far out at sea. The black and white birds you can see all year, at the aquarium in Ålesund, are penguins.`,
      source: 'https://en.wikipedia.org/wiki/VOC_ship_Akerendam',
    },
    xbow: {
      name: 'The ship that is on backwards',
      icon: '🚢',
      difficulty: 'medium',
      clue: 'One ship off the islands has a very strange nose. The captain does not seem worried about his coffee.',
      fact: 'Shipbuilders in Ulsteinvik turned the bow of a ship the other way round. Instead of climbing each wave and crashing down, the X-BOW slices through it. The first ship with one was delivered in 2006.',
      more: `Norway’s sailors were sceptical, since a ship had leaned forward at the front for a few hundred years. In the test tank it did what it promised: less slamming, less rocking, and a crew that could sleep. You can find the shape on the back of the Norwegian 100-kroner note.

Ulsteinvik is a small town, but ships from here and the yards around it work on oceans all over the world. It is the sort of thing people put down to [local stubbornness](sunnmoring).`,
      source: 'https://ulstein.com/news/ulstein-x-bow-how-it-started',
    },
    chair: {
      name: 'Please sit down',
      icon: '💺',
      difficulty: 'easy',
      clue: 'By a fjord behind Ålesund somebody has put the living room outside. It looks very hard to get up from.',
      fact: 'In 1934 Jens Ekornes got some machines from Germany and began to make springs by the fjord in Sykkylven. In 1971 the factory brought out an armchair that leans back when you do. Millions of people have since fallen asleep in a Stressless.',
      more: `Springs were a sensible start: everybody who made a sofa or a mattress needed them. Mattresses followed, and then the chair. It has no buttons or handles for leaning back. You simply do it, and the chair comes along.

The idea was a chair for watching television, which was still quite new in Norway. The TV was new, that is. Sitting down was not.

There are several furniture factories in these fjords, in villages where you would expect a church, a boathouse and some sheep. Those are there as well.`,
      source: 'https://www.ekornes.com/en/about-ekornes/the-ekornes-history',
    },
    aasen: {
      name: 'The man who collected words',
      icon: '🎒',
      difficulty: 'medium',
      clue: 'In the valley at Ørsta a man with a rucksack keeps asking people how they say “I”. He seems delighted that nobody agrees.',
      fact: 'Ivar Aasen, a farmer’s son from Ørsta, travelled Norway in the 1840s and wrote down how ordinary people spoke. From their dialects he built a new written language. It is called [Nynorsk](nynorsk), and Norway still uses it.',
      more: `Norway had been ruled from Denmark for about 400 years, and everybody wrote Danish. Nobody in the valleys spoke it. Aasen, who had taught himself most of what he knew, thought that a country should be able to write the way it talks.

He walked a good part of the way: more than 2,000 kilometres, by one count. A grammar came in 1848 and a dictionary in 1850.

Try it yourself. Ask Norwegians to say “I”. You may get “jeg”, “eg”, “æ”, “æg”, “e”, “i” or “je”, and every one of them is right.`,
      source: 'https://en.wikipedia.org/wiki/Ivar_Aasen',
    },
    kettle: {
      name: 'Tea for England',
      icon: '🫖',
      difficulty: 'medium',
      clue: 'A pipe leaves the coast at Aukra and disappears into the sea. Somebody at the other end is waiting for a cup of tea.',
      fact: 'Gas from the deep Ormen Lange field comes ashore on the island of Gossen, and goes on through a pipe on the seabed to England, 1,166 kilometres away. It was the longest of its kind in the world when it opened, and has boiled a great many kettles.',
      more: `The field lies about 120 kilometres out, under 800 to 1,100 metres of water. There is no platform to look at. Everything stands on the seabed and is steered from land.

When it was planned, the gas was meant to cover up to a fifth of what Britain uses.

Ormen Lange, “the Long Serpent”, was the most famous ship of the Viking age. It belonged to King Olav Tryggvason. A gas field that sends something long and thin to England could hardly have been called anything else.`,
      source: 'https://en.wikipedia.org/wiki/Langeled_pipeline',
    },
    cave: {
      name: 'The troll church',
      icon: '🕯️',
      difficulty: 'hidden',
      clue: 'North of Molde there is a dark hole in a mountainside, with a glimmer of white inside. Listen: is that an organ?',
      fact: 'Trollkirka, “the troll church”, is a set of caves inside a mountain near Molde. You wade in with a torch along an underground stream, and come to a hall where a waterfall drops 14 metres into a bowl of white marble.',
      more: `The water made it. Marble dissolves, very slowly, and a stream with a few thousand years to spare can hollow out a mountain.

The walk up takes an hour and a half, and it is steep. Bring a proper lamp and shoes that may get wet. No troll has been seen at a service, but then nobody has been there at night to check.

There are more caves further up, and a small lake with marble shores.`,
      source: 'https://www.visitnorway.com/listings/hike-the-trollkirka-caves/20859/',
    },
  },
  sights: {
    atlantic: {
      name: 'The Atlantic Road',
      icon: '🌊',
      fact: 'Eight bridges hop from rock to rock for 8.3 kilometres, right at the edge of the ocean. Seen from the right spot, the tallest one seems to end in mid-air. The builders met 12 hurricanes before it opened in 1989.',
      more: `The bridge is called Storseisundbrua. It bends and climbs at the same time so that ships can pass under it, and that is what plays the trick on your eyes.

Some people come on a calm evening for the sunset, others in an autumn storm to be hit by the sea. One of the other bridges has walkways along the sides for people who want to fish: cod, coalfish and mackerel pass below with the tide.

A quarter of the bill was paid by tolls. That was meant to take 15 years. It took ten, and then the toll booth was taken away.`,
      source: 'https://en.wikipedia.org/wiki/Atlantic_Ocean_Road',
    },
    ona: {
      name: 'Ona, a lighthouse with a village',
      icon: '🚨',
      fact: 'A red lighthouse from 1867 stands on the highest rock of a tiny island far out in the sea. The fishing village huddles below it. Some 50 families lived here in the 1600s. Today about 15 people stay the winter.',
      more: `Why live out here? Because the fish does. The fewer hours you had to row, the more you could catch, and on a bad day you were home before the others.

The tower is made of cast iron. Since 1971 it has looked after itself, so the keeper could go home, but the old lens still turns.

A bridge joins Ona to its neighbour Husøya. Everything else comes with the ferry from the mainland, when the weather agrees.`,
      source: 'https://en.wikipedia.org/wiki/Ona_Lighthouse',
    },
    smola: {
      name: 'Smøla, eagles and a black blade',
      icon: '🦅',
      fact: 'The flat island of Smøla is full of white-tailed eagles, and since 2002 also of wind turbines. The two did not get on. So scientists painted one of the three blades black on four turbines, to make them easier to see. Far fewer birds were killed there.',
      more: `A white-tailed eagle is as wide as a door is tall, and then some: up to two and a half metres from wingtip to wingtip. It looks down for fish, not ahead for propellers.

In the test the number of dead birds at the painted turbines fell by about 70 per cent. It was a small test, and a later one in the Netherlands saw no such effect, so nobody can say for sure. More than 130 eagles have been found dead under the 68 turbines, yet about as many pairs nest on the island as before.

The turbines are getting old. The plan is to replace them with 25 bigger ones.`,
      source: 'https://spectrum.ieee.org/bird-deaths-from-wind-turbines',
    },
    rodven: {
      name: 'The church on crutches',
      icon: '⛪',
      fact: 'The [stave church](stavechurch) at Rødven has stood by its fjord since the Middle Ages, and leans on long, slanting poles. They hold it up when the wind blows. Only one other stave church has them: Kvernes, further out on the coast.',
      more: `Stave churches are built around upright posts, “staves”, and there were once many hundreds of them in Norway. Fewer than 30 are left. Most have been rebuilt so often that no part of them is quite the same age.

The village got a new church in 1907, and it stands just across the road. The old one was allowed to rest, but it is woken once a year: there is a service at [Olsok](olsok), at the end of July.`,
      source: 'https://en.wikipedia.org/wiki/R%C3%B8dven_Stave_Church',
    },
    alps: {
      name: 'The Sunnmøre Alps, skis to the sea',
      icon: '⛷️',
      fact: 'Slogen rises 1,564 metres straight out of the Hjørundfjord. In spring people climb these mountains on skis, eat their sandwiches, and ski all the way down to the beach. The sea is at the end of the slope. Do remember to brake.',
      more: `The trick is to glue long strips called skins under your skis. They slide forwards but not backwards. Mohair from goats does the job well. At the top you peel them off.

The Englishman William Cecil Slingsby climbed Slogen in 1884, and thought it one of the most beautiful mountains he knew. He and his friends made these fjords famous among climbers, and stayed at the same wooden hotels that still stand here.

In April you can ski in the morning and swim in the afternoon. The first is a pleasure, the second is a dare.`,
      source: 'https://en.wikipedia.org/wiki/Slogen',
    },
    vinnu: {
      name: 'Vinnufossen',
      icon: '💧',
      fact: 'From a glacier high above Sunndal the water of Vinnufossen comes down about 845 metres. It is one of the tallest waterfalls in Europe. Stand two Eiffel Towers on top of each other, add half a one, and you are nearly there.',
      more: `It does not fall in one go. It leaps, hits the rock, spreads out like a veil and leaps again.

Experts do not agree on how to measure a waterfall, or on which one is Europe’s tallest. There are other candidates in these same valleys, and people here are happy to argue for theirs.

It is at its wildest in early summer, when the glacier melts. In winter it goes quiet and turns to ice.`,
      source: 'https://www.visitnorway.com/listings/vinnu-waterfall/26835/',
    },
  },
  topics: {
    bacalao: {
      name: 'Bacalao',
      when: 'A stew',
      text: 'In Spain the word simply means cod. In Norway it is a stew: klippfisk with potatoes and onions, and with tomatoes and olive oil from far away. It came north with the fish trade, and Kristiansund treats it as its own. There is even a contest for the best one.',
      source: 'https://lokalhistoriewiki.no/wiki/Norsk_klippfiskmuseum',
    },
    sunnmoring: {
      name: 'The sunnmøring',
      when: 'A person from Sunnmøre',
      text: 'Sunnmøre is the district around Ålesund. Its people have a name for being hard-working, inventive and very careful with money, and the rest of Norway tells jokes about it. They tell most of them themselves, since jokes are free. There is something in it: this small corner of steep mountains and little farmland is full of furniture factories, shipyards and fishing companies.',
      source: 'https://en.wikipedia.org/wiki/Sunnm%C3%B8re',
    },
    nynorsk: {
      name: 'Nynorsk',
      when: '“New Norwegian”',
      text: 'Norway has two ways of writing Norwegian. Bokmål, “book language”, grew out of Danish and is used by most people. Nynorsk was built from the dialects by Ivar Aasen, and is used by perhaps one in ten, most of them in the west. Every schoolchild learns both, and most complain about one of them. Nobody speaks either: people speak their own dialect, also on television and in parliament.',
      source: 'https://en.wikipedia.org/wiki/Nynorsk',
    },
    olsok: {
      name: 'Olsok',
      when: 'St Olav’s Day, 28–29 July',
      text: 'King Olav Haraldsson fell in battle on 29 July 1030 and was soon called a saint. In the Middle Ages pilgrims came from all over northern Europe to his grave in Trondheim. The eve and the day are still marked with church services, plays and bonfires.',
      source: 'https://en.wikipedia.org/wiki/Olsok',
    },
    runde: {
      name: 'Runde',
      text: 'A small island south-west of Ålesund, with about a hundred people and more than half a million seabirds. Most of the birds live in the cliffs on the side towards the ocean.',
      source: 'https://en.wikipedia.org/wiki/Runde',
      coords: [62.401, 5.624],
      across: 180,
    },
    sunnmore: {
      name: 'Sunnmøre',
      text: 'The southern third of Møre og Romsdal, with Ålesund as its town. The county is put together from three old districts: Sunnmøre, Romsdal and Nordmøre. Sunnmøre has more than half the people in it.',
      source: 'https://en.wikipedia.org/wiki/Sunnm%C3%B8re',
      coords: [62.2, 6.5],
      across: 260,
      area: true,
    },
  },
})
