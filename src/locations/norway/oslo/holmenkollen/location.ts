import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Holmenkollen',
  kind: 'area',
  tagline: 'The hill where Oslo goes to ski, shout, sledge and eat apple cake. Bring mittens.',
  coords: [59.955, 10.6625],
  pin: [-1.9, -7.1, 0.75],
  secrets: {
    klister: {
      name: 'A sticky start',
      icon: '🧴',
      difficulty: 'easy',
      clue: 'Somebody is waxing skis with a very large tube. Gloves would have been wise.',
      fact: 'Skis must slide forwards but not backwards. On wet or icy snow the answer is klister, a goo that comes in a tube and grips the snow. The name is simply Norwegian for “paste”. It also grips mittens, hair and car seats.',
      more: `Peter Østbye patented his klister in 1913. The year after, he used it to win the 18-kilometre race here at Holmenkollen, and sold it for two kroner a tube.

In the poor 1930s some skiers cooked their own instead. One man remembered a recipe of beeswax, resin, melted gramophone records and bicycle tubes. Now and then he and his friends blew up a kitchen.

For cold, dry snow there is hard wax instead, in little tins with a colour for each temperature. The famous ones are from [Swix](swix). Ask a Norwegian which colour is right today, and make sure you have time.`,
      source: 'https://www.skiinghistory.org/history/grip-and-glide-short-history-ski-wax',
    },
    lunch: {
      name: 'Four fingers',
      icon: '🍫',
      difficulty: 'easy',
      clue: 'Three people and a snowman are taking a break. There is enough for everybody.',
      fact: 'A ski trip needs an orange and a [Kvikk Lunsj](kvikklunsj), “quick lunch”: four wafer fingers in milk chocolate, on sale since 1937. Norwegians eat about nine bars a year each, and four of them at Easter.',
      more: `Yes, it looks like another chocolate you may know. That one came first, by two years. Please do not bring it up on the trip.

It has been sold as food for skiers from the start. In the 1960s the wrapper also got the mountain code: rules for staying alive outdoors, such as turning back in time. There is no shame in turning round.

A proper lunch box has bread with [brown cheese](brunost) as well.`,
      source: 'https://en.wikipedia.org/wiki/Kvikk_Lunsj',
    },
    cake: {
      name: 'Skiers’ fuel',
      icon: '🍰',
      difficulty: 'medium',
      clue: 'Something smells of apples and cinnamon at the dark timber house up the hill.',
      fact: 'Frognerseteren, a timber restaurant with dragons on the roof, is famous for its apple cake with whipped cream. It is said that Karl A. Samuelsen, who ran the place, came up with it in the 1920s.',
      more: `The oldest part of the house is from 1891. This was the time of the [dragon style](dragestil), when Norwegians wanted buildings that looked like something Vikings would recognise.

It is the last stop on the metro line, more than 400 metres above the fjord. Many people ski for hours in the forest and end up here. Some take the metro up, eat the cake, and take the metro down again. That also counts as fresh air.`,
      source: 'https://www.visitnorway.com/listings/frognerseteren-kaf%C3%A9-seterstua/3084/',
    },
    pond: {
      name: 'Take the chance',
      icon: '🛁',
      difficulty: 'medium',
      clue: 'There is a bell frozen into the pond below the ski jump. What is it waiting for? Summer, perhaps.',
      fact: 'In summer people swam in the pond below the ski jump. From 1983 to 2002 it also had a TV contest, “Ta sjansen” (“take the chance”): roll down a ramp in a homemade boat, cross the pond and ring the bell. Few looked seaworthy.',
      more: `The pond was made around 1890, by damming a brook to give the hotels water, and ice in winter. When winter came it was emptied, and the bottom became the place where the ski jumpers stopped. In summer it was filled again, in its last years up to six metres deep.

It disappeared when the new ski jump was built in 2008. The bell was sold at auction the same year, for charity. Here on this island the pond gets to stay.`,
      source: 'https://lokalhistoriewiki.no/wiki/Ta_sjansen_i_Holmenkollen',
    },
    biathlon: {
      name: 'Hold your breath',
      icon: '🎯',
      difficulty: 'medium',
      clue: 'Five small black dots, one very loud heart.',
      fact: 'In biathlon you ski as fast as you can, then lie down and hit five targets as small as golf balls, 50 metres away. Each miss costs you an extra lap of 150 metres. Some of the world’s best come from Norway.',
      more: `It started with soldiers. In 1767, ski troops guarding the border between Norway and Sweden held contests in skiing and shooting, with prizes.

People often say that biathletes fire between two heartbeats. With a pulse of 160 that is hardly possible. What they do is slow down a little before the range, and shoot in the pause after breathing out.

Lying down, the target is 45 millimetres wide. Standing up it is 115, because nobody’s legs are calm after that hill.`,
      source: 'https://www.biathlonworld.com/discover-biathlon/history/military-origins',
    },
    moose: {
      name: 'Right of way',
      icon: '🫎',
      difficulty: 'hidden',
      clue: 'Among the spruces up on the right somebody has antlers, and no skis.',
      fact: 'The forest above Oslo has moose. A bull can weigh 700 kilos. In winters with deep snow, food is hard to find, and hungry moose may walk down among the houses to eat the fruit trees. Here a farmer with hay keeps them in the forest.',
      more: `On its long legs a moose can wade through snow where a skier sinks to the waist. Even so, a prepared ski track is easier to walk on, and the moose has noticed.

If you meet one in the track, you stop, keep your distance and wait. It is not being rude. It is saving energy, and it was here first.

In winter it lives on twigs and pine shoots, many kilos a day. The bulls also drop their antlers during the winter and grow new ones in spring. This one has not got round to it yet.`,
      source: 'https://snl.no/elg',
    },
    troll: {
      name: 'The sixth judge',
      icon: '🧌',
      difficulty: 'hidden',
      clue: 'That is an odd pile of snow at the foot of the ski jump. It seems to be following the competition.',
      fact: 'Kollentrollet, “the hill troll”, is a 6.7-metre concrete troll by the sculptor Nils Aas. It has sat here watching the ski jump since 2002. In the real contests five judges give up to 20 points each for style.',
      more: `The highest and the lowest mark are thrown out, and the three in the middle count. For full marks you must be calm in the air and land like a skier from [Telemark](norheim): one foot in front of the other, knees bent, arms out.

The troll has never published its scores. It does look as if it has been waiting for a really good one.`,
      source: 'https://www.visitoslo.com/attraction/the-holmenkollen-troll',
    },
    lights: {
      name: 'Lights out',
      icon: '🔦',
      difficulty: 'medium',
      clue: 'After dark a string of lamps shows the way through the forest. Stay until closing time.',
      fact: 'Oslo’s first ski trail with electric light opened in 1946, from Frognerseteren. Today people ski through the forest after work. At ten in the evening the lights are switched off, whether you are home or not.',
      more: `In December the sun sets soon after three in Oslo. Without the lamps, nobody with a job or a school desk could ski on a weekday. In the Oslo area there are now around 100 kilometres of lit trails, and they are free to use.

When the lamps go out, the forest does not close. People switch on a headlamp and carry on. Now and then the light finds a pair of eyes.`,
      source: 'https://aktivioslo.no/info/lysloyper/',
    },
    king: {
      name: 'The king who jumped',
      icon: '🐩',
      difficulty: 'medium',
      clue: 'A bronze skier and a bronze dog are out for a walk between the stadium and the ski jump. One of them once came here by air.',
      fact: '[King Olav V](olav5) loved to go skiing, so his statue does too, with the dog. But he had done something braver here. In 1922 and 1923, as a young crown prince, he took part in the ski jumping contest at Holmenkollen himself.',
      more: `He won his Olympic gold medal in another sport, sailing, in 1928.

The dog is called Troll. The statue was a present from Norway’s outdoor organisations for the king’s 80th birthday, and he unveiled it himself in 1984. The sculptor was Annasif Døhlen.

In 2014 one of the ski poles disappeared, two metres of bronze. The sculptor’s nephew was asked to make a new one. He went looking first, and found the old one stuck in a stone wall.`,
      source: 'https://snl.no/Olav_5',
    },
  },
  sights: {
    jump: {
      name: 'The ski jump',
      icon: '⛷️',
      fact: 'The first contest was held here in January 1892, with around 15,000 people watching. The longest jump was 21.5 metres. The hill has been rebuilt again and again since, and the record is now 144 metres.',
      more: `In the beginning there was no tower, only a slope and a take-off that was built anew each winter. Every generation found the hill too small, and the tower grew. The Winter Olympics came in 1952.

The tower you see is from 2010, made of steel, with walls that keep the wind off the jumpers. There is a lift inside and a view over the whole city and the fjord from the top.

You do not have to jump. Most people take the lift down again. The others hang from a wire: the zip line from the top is 361 metres long.`,
      source: 'https://en.wikipedia.org/wiki/Holmenkollbakken',
      at: [-2.6, 4.2, 6.6],
      size: [6, 4],
    },
    museum: {
      name: 'The Ski Museum',
      icon: '🎿',
      fact: 'The world’s oldest ski museum opened in 1923, and now sits under the ski jump. Its oldest ski, found in a bog at Drevja in northern Norway, is about 5,200 years old: older than the great pyramids.',
      more: `For most of that time skis were not for fun. They were how you hunted, fetched firewood and visited the neighbours for half the year. Many skiers had just one pole, and used it as a brake.

Then, in the 1800s, [Sondre Norheim](norheim) and others began to play with them. The museum also has equipment from the polar explorers [Fridtjof Nansen](nansen) and [Roald Amundsen](amundsen). Amundsen won the race to the South Pole partly because his men were very good skiers.`,
      source: 'https://snl.no/Skimuseet',
      at: [-6.1, 4.9, 6.2],
      size: [2, 1.4],
    },
    chapel: {
      name: 'Holmenkollen Chapel',
      icon: '⛪',
      fact: 'A wooden chapel from 1903, with dragons on the roof like the old [stave churches](stavechurch). It was burned down by arson in 1992. People gave money, and in 1996 a new chapel stood in its place, almost exactly like the first.',
      more: `It was one of several Norwegian churches set on fire in the early 1990s. Some of them were hundreds of years old.

Princess Astrid led the collection for the new one, and the royal family goes there at Christmas. It is much used for weddings and christenings, and during the ski races in March and at Christmas skiers stop by. The skis wait outside.`,
      source: 'https://en.wikipedia.org/wiki/Holmenkollen_Chapel',
      at: [7.7, -1.7, 7.8],
      size: [2, 1.8],
    },
    sledge: {
      name: 'Korketrekkeren',
      icon: '🛷',
      fact: '“The Corkscrew” is a sledge run of more than two kilometres, with bend after bend, down 255 metres. At the bottom you take your sledge on the metro, ride back up, and do it all again.',
      more: `It was built in the 1890s as a road up to Frognerseteren. The bends made the climb gentler. On a sledge going the other way, they do the opposite.

The way down takes eight to ten minutes. The metro back up takes longer, which leaves time to empty the snow out of your boots. You can hire a sledge at the top.`,
      source: 'https://en.wikipedia.org/wiki/Korketrekkeren',
      at: [12.2, -0.6, 3],
      size: [3.4, 9],
    },
    fifty: {
      name: 'The 50-kilometre race',
      icon: '🏕️',
      fact: 'The world’s first 50-kilometre ski race passed this hill in 1888: 17 started, 12 finished. It is still the great race of Holmenkollen each March, and part of the crowd spends the night in the forest to get a good spot.',
      more: `The skiers go round and round in the woods for about two hours, so they pass the same tent many times. In between there is time for a fire, a sausage and a song. In good years the crowd in the forest and the arena together has been put at up to 100,000.

Men and women have both raced the full distance since 2023. Before that, the women had to make do with 30 kilometres.

Some supporters like to run beside the skiers with a flag. They usually last about ten metres.`,
      source: 'https://swixsport.com/eu/article/cross-country-ski/fifty-km-a-mythical-exercise',
      at: [-0.4, -8.4, 7],
      size: [1.5, 1.5],
    },
    hotel: {
      name: 'The fresh-air hotel',
      icon: '🏨',
      fact: 'This hotel opened in 1894 as a sanatorium. People who could afford it came up here to get well, or just less tired. The cure was rest, good food and a lot of cold, clean air. The timber is carved in the [dragon style](dragestil).',
      more: `The man behind it was a lung doctor, Ingebrigt Christian Holm. He bought a piece of the hill and dammed a small lake for water. The agreement also gave him the right to keep a little rowing boat on it, and to cut its ice in winter.

It became an ordinary hotel in 1914, after a big wooden hotel next door had burned down. During [the occupation](war) the German air force had its headquarters here.

In 2022 the old house was opened again after a long repair, painted in its first colours: dark brown and navy blue. The cold air is still free.`,
      source: 'https://lokalhistoriewiki.no/wiki/Holmenkollen_Sanatorium',
      at: [-10.4, 8.6, 5.7],
      size: [3.8, 2.6],
    },
    mast: {
      name: 'Tryvannstårnet',
      icon: '📻',
      fact: 'From 1962 this 118-metre tower sent radio and television out over Oslo. In 2017 Norway became the first country to switch off national FM radio, and the tower fell silent. Millions of old radios had nothing more to say.',
      more: `It stands on one of the highest hills in the city, 529 metres above the sea. Three wooden lookout towers stood here before it, the first from 1867, just for the view.

This one has a room for visitors 60 metres up. On a clear day, it is said, you could see all the way to Sweden. It has been closed since 2005, because of the fire rules. The city sold the tower to a property developer who wants to let people in again, and serve them food.

National radio is digital now. Many drivers were not amused: their cars had to learn it too.`,
      source: 'https://lokalhistoriewiki.no/wiki/Tryvannst%C3%A5rnet',
      at: [0.4, -16.9, 11.3],
      size: [1.6, 1.4],
    },
  },
  topics: {
    swix: {
      name: 'Swix',
      when: 'Ski wax since 1946',
      text: 'Swix is so common that many Norwegians use the name for any ski wax. It began in Sweden in 1946, where the skier Martin Matsbo helped to make waxes in a laboratory instead of a saucepan. There were three hard waxes to begin with, each in its own colour: warm colours for mild snow, cool ones for cold snow. Before a big race whole teams of people do nothing but test wax. When Norway loses, it is often said to be their fault.',
      source: 'https://swixsport.com/eu/about-swix',
    },
    dragestil: {
      name: 'The dragon style',
      when: 'Dragestil, about 1880–1910',
      text: 'Norway was in a union with Sweden and wanted to look like itself. Architects found the answer in Viking ships and in the medieval stave churches: dark timber, steep roofs, wide eaves and a dragon’s head on every gable. It was used for hotels, restaurants and villas. The big hotel here at Holmenkollen is one of the finest that are left.',
      source: 'https://en.wikipedia.org/wiki/Dragestil',
    },
    norheim: {
      name: 'Sondre Norheim',
      when: 'Skier from Telemark, 1825–1897',
      text: 'A poor tenant farmer from Morgedal, a valley in Telemark, who loved to ski and to show off a little. He tied his heels to the skis with twisted roots or twigs, so that he could steer and jump without losing them. In 1868 he came to the capital and won the first national contest, aged 42. The bent-knee landing in ski jumping is still called a “telemark”. He later emigrated and died in North Dakota.',
      source: 'https://en.wikipedia.org/wiki/Sondre_Norheim',
    },
  },
})
