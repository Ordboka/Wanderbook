import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Nordland',
  kind: 'area',
  tagline: 'Hundreds of kilometres of coast with a county attached. In summer nobody can say when it is bedtime.',
  coords: [67.45, 15.75],
  was: ['norway/bodo#coastroad'],
  secrets: {
    lundehund: {
      name: 'The dog with too many toes',
      icon: '🐾',
      difficulty: 'easy',
      clue: 'On Værøy, the island beyond the tip of Lofoten, a small dog has gone into a hole. The tail is still outside.',
      fact: 'The Lundehund, “puffin dog”, was bred to crawl into burrows in the bird cliffs and fetch puffins. It has six toes on each foot, ears that can be folded shut, and a neck so bendy that it can lay its head on its own back.',
      more: `Puffins were food. They nest at the end of narrow tunnels in steep grass, where no person can reach, so people out here made themselves a dog that could. A visitor wrote about it as early as 1591.

Then nets took over, and by about 1900 the dogs were left in only one village: Måstad, on the far side of Værøy, where more than 120 people lived without a road. Twice in the 1900s disease nearly wiped them out. After the second time, in 1963, there were six left.

Every Lundehund alive comes from those few. There are now around 1,500, most of them with a sofa. Puffins are left in peace, and the people of Måstad moved to the other side of the island in the 1950s.`,
      source: 'https://en.wikipedia.org/wiki/Norwegian_Lundehund',
    },
    utrost: {
      name: 'The island that is not on the map',
      icon: '🌾',
      difficulty: 'hidden',
      clue: 'Far out, beyond the last island, three cormorants sit on a log. Follow them, if you have a boat to spare.',
      fact: 'West of Røst, says an old tale, lies Utrøst: a green island with barley, a goat with golden horns, and friendly people. It shows itself only to those in great need. A poor fisherman called Isak found it in a storm, after sailing past three cormorants on a log.',
      more: `On the shore sat a little old man in blue, with a very long beard. His three sons would be home soon, he said. Isak had already met them. They were the cormorants.

Isak was fed, went fishing with the brothers, and caught more than he had ever seen. He was sent home with a new boat and good advice, and he was lucky for the rest of his life. When he turned to look back, there was only sea.

The story was printed in the 1800s by [Peter Christen Asbjørnsen](moe), who collected folk tales all over the country. It has been a comfort to many a wet fisherman, and nobody on this coast will promise you that it is not true.`,
      source: 'https://www.lofoten.com/en/lofoten-en/the-magazine/the-legend-of-the-cormorants-from-utrost/',
    },
    reef: {
      name: 'The forest nobody had seen',
      icon: '🪸',
      difficulty: 'medium',
      clue: 'A small yellow boat far out to sea has lowered something on a long cable. What is there to look at down there?',
      fact: 'In 2002 scientists found a coral reef 43 kilometres long in the dark, 300 to 400 metres down, west of Røst. It was the largest of its kind that anybody knew of. The water is about two degrees, and no sunlight has ever reached it.',
      more: `The coral is called Lophelia, and is white, pink or orange. It does not need light. It stretches out its small arms and eats what the current brings.

A reef grows by a few millimetres a year on top of its own dead ancestors, so it takes thousands of years to make a big one. Redfish and tusk like it there, and hang about between the branches in larger numbers than on the bare seabed around.

Fishermen had always known that there was something down there: it ate their nets. Now they know what, and the worst kinds of fishing gear have to keep away from many of the reefs along the coast.`,
      source: 'https://en.wikipedia.org/wiki/R%C3%B8st_Reef',
    },
    lefse: {
      name: 'Dinner, folded',
      icon: '🫓',
      difficulty: 'medium',
      clue: 'In the hills inland from Bodø somebody is pouring brown sauce over something round and flat. It looks like pudding. It is dinner.',
      fact: 'Møsbrømlefse is the dish of [Salten](salten), the district around Bodø: a big, soft flatbread filled with a warm sauce of [brown cheese](brunost) and milk, then butter and sour cream. It is folded into a parcel, it is sweet, and it counts as dinner.',
      more: `You may use a fork, but purists eat it with their fingers. Tear off a corner, dip, repeat.

It was food for people who had been out in the cold all day and were going out again. Today it is served in cafés and at every gathering where there is a long table and somebody’s aunt. All of them have the right recipe, and no two are alike.

Allow some time afterwards. A nap is not part of the tradition, but it does tend to follow.`,
      source: 'https://visitbodo.com/en/mosbromlefse/',
    },
    whisky: {
      name: 'The only forklift in the village',
      icon: '🥃',
      difficulty: 'medium',
      clue: 'On some tiny islands off Helgeland, a barrel is going for a drive. There is not much other traffic.',
      fact: 'A handful of people live on Myken, 32 kilometres out in the sea and just north of the [Arctic Circle](arcticcircle). There are no cars. The main vehicle is a forklift, and it belongs to the whisky distillery.',
      more: `Whisky needs barley, time and a good deal of water, and a small rock in the ocean has only one of those. So the distillery takes its water from the sea and removes the salt.

The barrels then lie by the shore for years and listen to the waves. Whether you can taste that is a question people travel two hours by boat to look into.

About 150 people once lived here, from fishing. In summer the old houses fill up again with families, and the forklift has to look both ways.`,
      source: 'https://www.visitnorway.com/listings/the-islands-of-myken/217658/',
    },
  },
  sights: {
    coastroad: {
      name: 'The coast road',
      icon: '⛴️',
      fact: 'Kystriksveien, the coast road, runs for 650 kilometres from Steinkjer to Bodø, and at least six times the road simply stops and becomes a ferry. On one of the crossings you pass the [Arctic Circle](arcticcircle) by boat, ideally with a waffle in your hand.',
      more: `There is a faster way, the main road over the mountains. This is the other one, for people who are not in a hurry, and it helps not to be: if you miss the ferry, you wait for the next.

The crossings take from ten minutes to an hour. You drive on board, leave the car, go up to the café and look at mountains. Then a voice says it is time to go back down. For people who live here it is not a cruise, but the way to school, the dentist and the shop.

Cyclists love it too. Near the glacier [Svartisen](svartisen) the road disappears into a long tunnel under the mountain.`,
      source: 'https://nasjonaleturistveger.no/en/routes/helgelandskysten',
    },
    boat: {
      name: 'The Nordland boat',
      icon: '⛵',
      fact: 'Light, slim, and pointed at both ends: this is what became of the Viking ship. In boats like these, with oars and one square sail, people caught most of Norway’s cod for some 300 years. The county has one in its coat of arms.',
      more: `The boats came in nine sizes, each with its own name. The smallest, for one or two people, is just over five metres long. The largest, the fembøring, could be 14, with a crew of six or seven and a tiny cabin at the back.

The planks overlap, held together with iron nails, exactly as a thousand years ago. That makes a hull that bends a little with each wave instead of arguing with it. The sails were woven from wool until the 1700s.

From all along the coast they sailed to Lofoten each winter, hundreds of kilometres in January in an open boat. Engines took over around 1900, but a few were still at work in the 1970s. Today people sail them for the joy of it.`,
      source: 'https://snl.no/nordlandsb%C3%A5t',
    },
    tower: {
      name: 'The Hamsun Centre',
      icon: '🏢',
      fact: 'A black wooden tower with long grass for hair leans over the fields of [Hamarøy](hamaroy), where the writer [Knut Hamsun](hamsun) grew up. The American architect Steven Holl thought of the building as a body, and gave it a yellow balcony or two to stick out.',
      more: `Hamsun’s first great novel, “Hunger”, is about a man with an empty stomach and a head full of storms. Holl borrowed a line from it as his plan: “Building as a body: battleground of invisible forces”.

The black timber is a nod to the [stave churches](stavechurch), and the hair to roofs with grass on them, which you still find on farms. One of the balconies was inspired by an empty violin case. The tower has six floors, and the sun wanders through the white rooms at odd angles.

It opened in 2009. Many liked it, some did not, and there was a long argument about whether Hamsun should have a house at all. He wrote like nobody else, and he supported Hitler to the end. The exhibition tells about both.`,
      source: 'https://en.wikipedia.org/wiki/Knut_Hamsun_Centre',
    },
    head: {
      name: 'The head that turns on its head',
      icon: '🗿',
      fact: 'On a beach meadow in Lofoten stands an iron head by the Swiss artist Markus Raetz. Walk around it and it changes 16 times. From one side it is a portrait. From another, the same head is upside down. The sheep have stopped noticing.',
      more: `It is part of Artscape Nordland, a gallery the size of a county, and one of the draughtiest. There was plenty of scenery here, but it is a long way between the museums. So in the 1990s artists from 18 countries were invited, and nearly every municipality got a work of its own.

There are 36 of them now, spread over a coast that takes days to drive. There is no ticket, no closing time and no roof.

This one is 178 centimetres tall, about as high as a grown-up, and stands two kilometres beyond the village of Eggum. You see the head you want to see, and then you take one more step.`,
      source: 'https://skulpturlandskap.no/artwork/head',
    },
    borgefjell: {
      name: 'Børgefjell, no signs',
      icon: '🦊',
      fact: 'There are almost no marked paths in this national park, and hardly any huts, and that is the idea. It was decided in 1932. You bring a map, a tent and good judgement. If you are very lucky, a rare Arctic fox comes to see how you are getting on.',
      more: `Børgefjell became Norway’s second national park in 1963. It covers more than 1,400 square kilometres of bare mountains, lakes and rivers along the Swedish border, and its highest top, Kvigtinden, is 1,699 metres. You can walk for days and meet nobody who is not a reindeer.

The reindeer have owners. South [Sámi](sami) families have herded here for centuries, and still do. The park’s name in their language is Byrkije.

The Arctic fox is the smallest dog in the mountains, brown in summer and white in winter. The bigger red fox is pushing it out, and only a few are left. If you find a den, go quietly round it.`,
      source: 'https://borgefjellnasjonalpark.no/en/about-the-national-park/',
    },
  },
  topics: {
    svartisen: {
      name: 'Svartisen',
      text: '“The black ice”, two large glaciers side by side near the Arctic Circle. The western one is the second largest glacier on the Norwegian mainland. One of its arms, Engabreen, comes down almost to the sea.',
      source: 'https://en.wikipedia.org/wiki/Svartisen',
      coords: [66.633, 14],
      across: 300,
      area: true,
    },
    salten: {
      name: 'Salten',
      text: 'The part of Nordland around Bodø, from the mountain Saltfjellet in the south up to Hamarøy in the north. Helgeland is the next district to the south.',
      source: 'https://en.wikipedia.org/wiki/Salten',
      coords: [67.3, 15.3],
      across: 380,
      area: true,
    },
    sulitjelma: {
      name: 'Sulitjelma',
      text: 'A mining village among high mountains by the border with Sweden. A Swedish businessman bought the rights to the copper in 1887, and the company began in 1891. The mines are closed now, and about 400 people live here.',
      source: 'https://en.wikipedia.org/wiki/Sulitjelma',
      coords: [67.133, 16.077],
      across: 260,
    },
    vega: {
      name: 'Vega',
      text: 'About 6,500 islands off the coast of Helgeland. Most of them are very small. For 1,500 years people here lived from fishing and a little farming, and from the down of wild eider ducks that they gave a house to nest in.',
      source: 'https://en.wikipedia.org/wiki/Vega_Municipality',
      coords: [65.675, 11.958],
      across: 280,
    },
    hamaroy: {
      name: 'Hamarøy',
      text: 'A place of islands, bays and pointed mountains north of Bodø, by the sea towards Lofoten. The writer Knut Hamsun grew up here.',
      source: 'https://en.wikipedia.org/wiki/Hamar%C3%B8y_Municipality',
      coords: [68.076, 15.782],
      across: 260,
    },
  },
})
