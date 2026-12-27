import { defineLocation } from '@/core/types'

// The whole south coast, from Lindesnes to the white towns in the east, with Kristiansand in the middle. The folder keeps the name of the town: it is the key of saved finds.
export default defineLocation({
  name: 'Sørlandet',
  kind: 'area',
  tagline: 'The south coast: white houses, warm rocks and a great many small boats. Norway goes here on summer holiday.',
  coords: [58.15, 8.0],
  secrets: {
    julius: {
      name: 'Julius comes home',
      icon: '🐒',
      difficulty: 'easy',
      clue: 'One guest at the coffee table has unusually long arms.',
      fact: 'Julius the chimpanzee was born at Kristiansand Zoo on 26 December 1979. His mother rejected him, so he grew up with two human families and became a TV star. Learning to be a chimpanzee took much longer.',
      more: `The zoo’s director and a doctor took the baby home, and he lived with their children by turns. In 1981 all of Norway met him on children’s television. He had a hit song before he was four.

Then he grew up. A young male chimpanzee is much stronger than a person, and he could not stay in a living room. The other chimpanzees did not accept him either, and Julius spent many years apart from them. It is a sad chapter, and a reason zoos today try hard to keep a baby among its own kind.

In 2005 the old leader of the group died. Julius was let in again, and after a difficult start he became the leader himself. He has had young of his own.`,
      source: 'https://en.wikipedia.org/wiki/Julius_(chimpanzee)',
    },
    skerry: {
      name: 'A cloud, briefly',
      icon: '⛱️',
      difficulty: 'easy',
      clue: 'Three small boats have the same rock in mind.',
      fact: 'The coast from here is a belt of small bare islands, called [skerries](skerries). Large parts are kept open for everybody, so you may land on a warm rock, spread a towel and stay. A cloud is no reason to go home.',
      more: `Half of Norway would like a cabin right by this sea, and then there would be no room for the other half. The answer was Skjærgårdsparken, “the archipelago park”. Owners promise not to build, and the state looks after the land and lets everyone in. The first part was set up between 1972 and 1978, and today it runs in pieces along the coast from Bamble to Lindesnes.

A proper southern summer day needs a wooden boat with a slow engine, a bag of prawns, and a wool jumper. The jumper is for when the sun goes in. The best rocks are the ones the ice polished smooth, since they stay warm into the evening.`,
      source: 'https://snl.no/Skj%C3%A6rg%C3%A5rdsparken',
    },
    icecream: {
      name: 'The man who brought home dessert',
      icon: '🍦',
      difficulty: 'medium',
      clue: 'Somebody is about to come back from America with a heavy suitcase.',
      fact: 'Sven Hennig-Olsen learned to make ice cream in Chicago. In 1924 he came home to Kristiansand with machinery and a book of recipes, and opened a shop. The family firm now makes about 32 million litres a year.',
      more: `The shop in Markens gate also sold tobacco, and the ice cream was made in the back room. Sven died in 1945. Later his son Otto took over and built a proper factory by the sea, which opened in 1960. The company is still owned by the family and still in Kristiansand.

Thirty-two million litres would fill about thirteen Olympic swimming pools, though nobody has been allowed to try.`,
      source: 'https://www.hennig-olsen.no/om-oss',
    },
    robbers: {
      name: 'Three robbers and a fire',
      icon: '🧺',
      difficulty: 'medium',
      clue: 'The baker of the little yellow town has been counting his loaves. Watch for tiptoes.',
      fact: 'Every Norwegian child knows Cardamom Town, invented by [Thorbjørn Egner](egner). Three robbers live outside it with a lion and steal what they need. Then the tower catches fire, and they save the day. The zoo has built the whole town.',
      more: `The story started on the radio, became a book in 1955 and a play the year after, and is still performed all the time. The robbers, Kasper, Jesper and Jonatan, are hopeless housekeepers. They are caught, and treated kindly. After their brave work at the fire they are offered real jobs: one becomes fire chief, one a circus director and one, naturally, a baker.

Kardemomme by, as it is called in Norwegian, opened at Kristiansand Zoo in 1991. The houses follow Egner’s own drawings, and families can rent some of them and sleep there. He saw it being built, but died in 1990, before it was finished.`,
      source: 'https://snl.no/Folk_og_r%C3%B8vere_i_Kardemomme_by',
    },
    pirate: {
      name: 'Pirates after bedtime',
      icon: '🏴‍☠️',
      difficulty: 'medium',
      clue: 'The black ship keeps still by day. Its audience is allowed to stay up late.',
      fact: 'A pirate show opened at Kristiansand Zoo in 1990, on a stage by a lake. The villain, Captain Sabertooth, became one of the best known figures in Norway. The show was moved to eleven at night, and children have gone to bed late ever since.',
      more: `Captain Sabertooth, “Kaptein Sabeltann”, was made up by Terje Formoe, who was in charge of entertainment at the zoo. He wrote the songs and played the captain himself. For the first two summers it was played by day. A late-night show in 1991 went so well that the captain has kept to the dark, and the story grew into films, books, records and a very large number of plastic swords.

The pirate on this island is no relation. He is an ordinary pirate, with an ordinary fear of six-year-olds.`,
      source: 'https://snl.no/Kaptein_Sabeltann',
    },
    terje: {
      name: 'Three barrels of grain',
      icon: '🚣',
      difficulty: 'medium',
      clue: 'A man with an empty rowing boat, a hungry family, and Denmark on the other side.',
      fact: 'In 1809 Britain blockaded Norway and people starved. In a famous poem by [Henrik Ibsen](ibsen), the sailor Terje Vigen rows to Denmark for food, is captured on the way home, and years later saves the very man who took him.',
      more: `The poem is from 1862. Terje sits in an English prison until the war ends in 1814. When he comes home his wife and little daughter are dead. He becomes a pilot, a man who guides ships through dangerous waters, and one stormy day he rescues a yacht. On board is the officer who captured him, now with a wife and child of his own. Terje has him in his power, and lets them live.

Real people did make the trip, more than 100 kilometres of open sea in an open boat, rowing or sailing. Ibsen lived in the town of Grimstad as a young man and was friends with an old pilot, Svend Haaø, who had been stopped by the British several times. Some of his crew ended up as prisoners in Britain.`,
      source: 'https://en.wikipedia.org/wiki/Terje_Vigen',
    },
    lookout: {
      name: 'Two grey ships',
      icon: '📡',
      difficulty: 'hidden',
      clue: 'Not every cabin on a skerry has an aerial. This one would rather not discuss it.',
      fact: 'On 20 May 1941 the German battleship Bismarck reached Norway’s south coast on its way to the Atlantic. Norwegians watching from the shore had the news sent to London, from a radio hidden near Flekkefjord.',
      more: `Norway was [occupied](war), and owning a secret transmitter could cost you your life. This one was at a farm called Helle, west of here. The farmer, Gunvald Tomstad, had joined the Norwegian Nazi party on purpose, by agreement with London, so that nobody would search him. His neighbours thought he was a traitor, and he could not tell them. The radio operator, Odd Starheim, had been working there disguised as a farmhand.

A Swedish cruiser had also seen the ships that day. The British went looking, and a week later Bismarck was sunk. The battles cost lives on a scale that is hard to picture: about 1,400 on the British ship Hood, and over 2,000 on Bismarck. Starheim was lost at sea in 1943, aged 26.`,
      source: 'https://en.wikipedia.org/wiki/Gunvald_Tomstad',
    },
    steam: {
      name: 'The train that stayed behind',
      icon: '🚂',
      difficulty: 'easy',
      clue: 'White puffs are rising beside the river, north of the town.',
      fact: 'The narrow little railway to Setesdal opened in 1896 and closed in 1962. Two years later railway enthusiasts were already running trains on a piece of it. It became Norway’s first museum railway, and has steam engines from 1894.',
      more: `The rails are only 1,067 millimetres apart. That is cheaper to build and gets round tighter bends. From 1938 the ordinary railway had reached Kristiansand, and travellers to the valley had to change trains at Grovane, a little north of the town. When the line closed, it was the last narrow one in Norway in normal service.

Eight kilometres are in use again, along the river Otra. In summer you can ride in the old wooden carriages. It is not the fastest way to get anywhere, and nobody on board minds.`,
      source: 'https://snl.no/Setesdalsbanen',
    },
    stev: {
      name: 'An argument in silver',
      icon: '🎶',
      difficulty: 'hidden',
      clue: 'Up the valley, two people in their best clothes are having a sing-song disagreement.',
      fact: 'In the valley of Setesdal people sing at each other. A “stev” is a verse of four lines, and one singer answers another, often with a tease. At least 25,000 are on record. Since 2019 this has been on UNESCO’s list of living heritage.',
      more: `There are only around 40 tunes, so it is the words that count: love, weather, neighbours. New ones are still written, in a dialect other Norwegians have to concentrate to follow.

The valley is just as proud of its silver. Families of smiths have worked there for about 300 years, making brooches with dangling discs for the traditional costume. Silver was thought to protect the wearer against supernatural dangers. A legend says the first smith got his silver from the king’s mines at Kongsberg, and had not asked the king.`,
      source: 'https://www.immateriellkulturarv.no/bidrag/setesdalsgangar-dans-og-spel-stev-og-stevjing/',
    },
  },
  sights: {
    whitetowns: {
      name: 'The white towns',
      icon: '🏘️',
      fact: 'Risør, Arendal, Grimstad and Lillesand are the best known of a string of white wooden harbour towns. Houses here used to be red, because white paint was expensive. When white came into fashion, many people painted only the side that others could see.',
      more: `That was often the side facing the sea. The back stayed red. These towns lived from sailing ships, so the sea was where people looked from.

Now white is what everybody expects of a house down here. In summer the harbours fill with boats, and everybody walks up and down the quay with an ice cream to look at them.`,
      source: 'https://snl.no/s%C3%B8rlandshus',
    },
    kunstsilo: {
      name: 'Kunstsilo',
      icon: '🌾',
      fact: 'A grain silo from 1935 that became an art museum in 2024. “Kunst” means art. The builders cut away the middle of the tall concrete tubes, so where the grain used to lie there is now a hall as high as a church.',
      more: `The silo was itself modern architecture when it was new, by Arne Korsmo and Sverre Aasland. Then the mill closed, and the city had 30 enormous concrete tubes and no grain.

The art inside is mostly Nordic, from the 1900s. Much of it was collected by Nicolai Tangen, who grew up in Kristiansand and now manages Norway’s [oil fund](oil). The tubes along the edge were sliced lengthwise, and on the roof there is a bar with a view of the sea.`,
      source: 'https://wallpaper.com/architecture/kunstsilo-art-gallery-norway',
    },
    lindesnes: {
      name: 'Lindesnes lighthouse',
      icon: '🔥',
      fact: 'The southern tip of mainland Norway, and the country’s first lighthouse. In 1656 it was a wooden tower with 30 tallow candles in it. Sailors complained that they could not see it, and it was soon put out.',
      more: `For almost 70 years the point was dark again. In 1725 the light came back, now as an open coal fire. To stop captains confusing it with the lighthouse at Skagen in Denmark, there were two fires, the other on a hill a little further west. Somebody had to carry the coal up and keep it burning, all night, in the wind.

The tower standing there now is from 1915. It is made of cast iron and still in use. The lamp has not needed a keeper since 2003, but two of them still work there and look after the place. A sign tells you how far it is to the North Cape at the other end of the country: 2,518 kilometres by road. You are not expected to do it the same day.`,
      source: 'https://lokalhistoriewiki.no/wiki/Lindesnes_fyr',
      at: [-14.6, 10.8, 5.2], size: [4, 4],
    },
    under: {
      name: 'Under',
      icon: '🐟',
      fact: 'Europe’s first underwater restaurant, opened near Lindesnes in 2019. It is a 34-metre concrete tube, half on land and half on the seabed. Guests eat five metres down, by a window eleven metres wide.',
      more: `The name is a pun: “under” means the same as in English, but in Norwegian it can also mean “wonder”. The architects, Snøhetta, made the walls half a metre thick and the outside deliberately rough, so that seaweed and shellfish can settle there. In time the building should turn into a reef.

It is also a research station. Cameras and other instruments on the outside study how the fish behave around it. Nobody has asked the fish to review the restaurant.`,
      source: 'https://www.snohetta.com/projects/under',
      at: [-9.8, 4.1, 1.5], size: [3.6, 3],
    },
    kilden: {
      name: 'Kilden',
      icon: '🎻',
      fact: 'The theatre and concert hall on the harbour, finished in 2012. The front is a huge wave of local oak. Behind it are four separate halls, home to a theatre, a symphony orchestra and an opera company.',
      more: `“Kilden” means the spring or the source. The Finnish architects ALA wanted the wall to mark the border between everyday life and make-believe: you walk in under the wave, and everything behind it is a story. The thick oak planks also make the foyer sound better.`,
      source: 'https://ala.fi/work/kilden-performing-arts-centre/',
      at: [2.5, 7.8, 2.8], size: [3, 4.4],
    },
    fort: {
      name: 'Christiansholm fortress',
      icon: '🏰',
      fact: 'Built by 1672 to guard the harbour, with walls up to five metres thick. It has been in battle exactly once: in September 1807, against a British squadron, which turned round and left.',
      more: `Norway and Denmark were one kingdom, and Britain was at war with it. HMS Spencer and her companions came for a Danish-Norwegian warship lying in the bay, and threatened to bombard the town. The guns of Christiansholm answered first. The British sailed off to an empty fort nearby and blew that up instead. Four of their own men died when they went to see why it had not gone off.

The fortress was retired in 1872. Today it stands beside the town beach, and is used for concerts, festivals and leaning against in the sun.`,
      source: 'https://en.wikipedia.org/wiki/Christiansholm_Fortress',
      at: [9, 0.7, 2], size: [2.7, 2.7],
    },
    grid: {
      name: 'Kvadraturen',
      icon: '📐',
      fact: 'King Christian IV of Denmark and Norway founded the town in 1641, on a flat stretch of sand, and gave it both his name and his idea of order: straight streets and right angles. The centre is still called the Quadrature.',
      more: `“Kristiansand” means more or less “Christian’s sand”. The king loved founding towns, and this one was meant to control the sea lane past the south coast. Merchants in the region were ordered to move in, whether or not they had been longing for right angles.

One corner escaped the great fire of 1892. It is called Posebyen, and has long rows of low white wooden houses. The name may come from the French “repos”, rest, because people there earned money by giving beds to soldiers. They also kept cows, pigs and hens in the back yards, so rest may be putting it strongly.`,
      source: 'https://en.wikipedia.org/wiki/Kristiansand',
      at: [1.4, -1.5, 1.6], size: [4.4, 4.6],
    },
  },
  topics: {
    egner: {
      name: 'Thorbjørn Egner',
      when: 'Author, artist and songwriter, 1912–1990',
      text: 'Egner wrote the stories, drew the pictures and composed songs too. Generations of Norwegians have grown up with his robbers, his animals of the Huckybucky Forest, and Karius and Baktus, two small trolls who live in the holes in a boy’s teeth and hate the toothbrush. His Cardamom Town has a single, very friendly law, which many Norwegians can recite. It comes down to being kind, and otherwise doing as you like.',
      source: 'https://en.wikipedia.org/wiki/Thorbj%C3%B8rn_Egner',
    },
    skerries: {
      name: 'Skerries',
      when: 'Skjær and holmer, in thousands',
      text: 'A skerry is a small, bare island of rock. Ice sheets ground this coast smooth, and the sea then filled in between the bumps. The belt of islands breaks the waves, so boats can travel in calm water behind them. The towns there, such as Lillesand, Grimstad and Arendal, grew rich on timber and wooden sailing ships. In 1884 Arendal was the leading shipping town in Norway, with about 500 ships. Then steam took over, and the white captains’ houses stayed as they were.',
      source: 'https://snl.no/Arendal',
    },
  },
})
