import { defineLocation } from '@/core/types'

// The town and the land around it: Kjerringøy in the north, Saltstraumen in the south, Fauske and Sulitjelma inland.
export default defineLocation({
  name: 'Bodø & Salten',
  kind: 'area',
  tagline: 'A young old town at the end of the railway, sea eagles over the harbour, and a strait where the sea runs like a river.',
  coords: [67.28, 14.5],
  was: ['norway/bodo'],
  secrets: {
    bigfish: {
      name: 'The one that pulled back',
      icon: '🎣',
      difficulty: 'easy',
      clue: 'Someone is fishing beside the whirlpools, standing perhaps a little too close to the edge.',
      fact: 'On 30 November 1995 Thor-Magnus Lekang stood on the shore at Saltstraumen and landed a coalfish of 22.7 kilos, a world record for a fishing rod. That is about as heavy as a seven-year-old, and a good deal less willing to come along.',
      more: `The current is a conveyor belt. Four times a day it brings plankton and small fish through a gap about 150 metres wide, and the big fish simply wait for dinner with their mouths open.

The coalfish is a cousin of the cod, dark on the back and very strong. It is also called saithe, and in Norwegian “sei”. The best place in the world to catch one from land may well be here, since you do not even need a boat. You do need solid shoes, and preferably a friend who holds on to you.`,
      source: 'https://britishseafishing.co.uk/saltstraumen-the-place-with-the-strongest-tides-in-the-world/',
    },
    toothbrush: {
      name: 'Brush, brush, goal',
      icon: '🪥',
      difficulty: 'easy',
      clue: 'There is a very large toothbrush at the football ground. Nobody there finds this strange.',
      fact: 'At a match in 1975 a fan of the football club Bodø/Glimt needed a baton to conduct the singing. Somebody handed him a toothbrush. A man from a toothbrush firm was in the crowd, and soon the fans had giant yellow ones. They still bring them.',
      more: `Glimt means “flash”. The town has little more than 40,000 people, and for a long time clubs from northern Norway were not even allowed to play in the top division.

In October 2021 the famous Italian club Roma came to visit, with the star coach José Mourinho. Glimt won 6–1. No team of his had ever let in six goals before.

In 2025 they became the first Norwegian men’s team to reach the semi-final of a European cup. In early 2026 they beat Manchester City 3–1 at home in the Champions League, and then knocked out Inter by winning in Milan as well. Dentists have been unusually quiet about how it is done.`,
      source: 'https://celticway.co.uk/news/19926813.dont-forget-giant-yellow-toothbrush-story-behind-bizarre-fan-symbol-celtics-rivals-bodo-glimt',
    },
    carpet: {
      name: 'Rolling up the runway',
      icon: '🛬',
      difficulty: 'medium',
      clue: 'The airport lies almost in the middle of town. What if you took hold of one end and pulled?',
      fact: 'Bodø is moving its whole airport about 900 metres to the south. The new one is due to open around 2029–30. The old runway will make way for a new part of town, on land about as large as today’s city centre.',
      more: `The airport grew up as a military base, and for years fighter jets took off so close to people’s kitchens that conversation had to wait. In 2012 parliament decided to move the jets to other bases, and the town saw its chance.

The rock for the new runway is blasted on the spot, about 3.5 million cubic metres of it. The old airport stays open until the day before the new one takes over. Then everything has to move in one night, which is worth remembering the next time you think moving house is hard.`,
      source: 'https://om.avinor.no/en/innovation/new-airport-bodo/residents/',
    },
    swindle: {
      name: 'The man who sent the bill',
      icon: '🧾',
      difficulty: 'medium',
      clue: 'On the island across the harbour an officer is guarding some barrels. A gentleman in a top hat waves from his ship, ever so politely.',
      fact: 'In 1818 officials in Bodø seized a huge load of smuggled English goods. The smuggler tricked the sheriff’s men, locked them up, took what he could carry and sailed home. Then came the bill, and Norway had to pay: £2,500 in cash and £15,500 in duty-free trade.',
      more: `The smuggler was John Everth. His firm rented houses on Nyholmen, the little island across the harbour, and brought in rum, tobacco and syrup without troubling the customs. The men he had locked up were sent back in a bad rowing boat. Luckily the sea was calm.

A man called Denovan put together a claim for damages, with forged letters and contracts. When the ship’s papers named the wrong owner, he simply had new ones made.

Norway was young and poor, and shared a king and a foreign minister with Sweden. The British threatened, the Swedes gave in, and in 1821 the Norwegians paid. Some years later the papers were shown to be false. But the money was gone, and London refused to look into it.

People were angry for generations. It was one of the reasons why Norwegians wanted to look after their own foreign affairs, which they have done since 1905. A cartoon from the time is called “The famous Bodø rats”.`,
      source: 'https://no.wikipedia.org/wiki/Bod%C3%B8saken',
    },
    strike: {
      name: 'The meeting on the ice',
      icon: '✊',
      difficulty: 'hidden',
      clue: 'High up near the glacier lies a frozen lake. The mining company owned everything around it, but not that.',
      fact: 'In the winter of 1907 the mine at Sulitjelma ordered its workers to wear lead tags. They called it the slave mark. The company owned all the land in the valley, so a thousand miners held their meeting on the frozen lake, and founded a union.',
      more: `Sulitjelma lies in the mountains inland from Bodø, close to Sweden. Copper was found there in the 1800s, and the mines became some of the biggest in the country. The company owned the houses, the shop and the ground. Union organisers were simply sent away.

The word about the meeting was passed from mouth to mouth. On the ice nobody could be thrown out for trespassing. The tags were never accepted, and conditions slowly got better.

The mines closed in 1991, but one of the tags is on show at the mining museum in Sulitjelma. It is a very small thing to have started all that.`,
      source: 'https://snl.no/Sulitjelma',
    },
    mjelle: {
      name: 'The beach with rubies in it, nearly',
      icon: '🏖️',
      difficulty: 'medium',
      clue: 'North of the town there is a beach of the wrong colour. Nobody has spilled anything.',
      fact: 'The beach at Mjelle is often red and purple. Some of it is the midnight sun, and some of it is garnet, a dark red gemstone, ground to sand. Wind and tide mix the grains anew all the time, so it never looks quite the same twice.',
      more: `Garnet sits in the rocks around here. Weather and sea break it loose, and it ends up on the beach among the white sand. Garnet is heavier than ordinary sand, so water and wind do not move the two in the same way. Some days the beach is redder than others.

Now and then somebody finds a piece large enough for a necklace. Most people find sand in their shoes.

The singer Terje Nilsen from Bodø wrote a song about the place, called simply “Mjelle”, and it made the beach famous. In this town everybody knows it, and quite a few will sing it if you are not careful.`,
      source: 'https://visitbodo.com/en/?p=2422',
    },
    marble: {
      name: 'The floor before it was a floor',
      icon: '🧳',
      difficulty: 'medium',
      clue: 'By the inner end of the fjord somebody is sawing into something pink. It is not salmon.',
      fact: 'If you have flown to Oslo, you have probably walked on a piece of Fauske. The floor of Oslo Airport is made of marble from this small town: about 25,000 square metres, more than three football pitches, pink and white like layer cake.',
      more: `The stone was once mud and shells at the bottom of a warm sea. Then continents crashed, and it was squeezed and baked until it turned into marble. The best-known kind is called Norwegian Rose.

People began to quarry it in 1882. Already in the 1890s they cut it with a long steel wire, driven by steam. Today it is still done with a wire, only now it is studded with diamonds.

There is Fauske marble in the UN building in New York and in the Stoclet Palace in Brussels, which is on the World Heritage List. King Haakon VII lies in it as well: his sarcophagus in Oslo is made of Fauske stone. The airport is easier to visit, and you may bring a suitcase.`,
      source: 'https://iugs-geoheritage.org/geoheritage_stones/fauske-marble/',
    },
  },
  sights: {
    stormen: {
      name: 'Stormen, the library by the harbour',
      icon: '📖',
      fact: 'Stormen means “the storm”, and in Bodø people know what they are talking about. It is a library and a concert hall in pale concrete, opened in 2014. In 2024 the library had 360,000 visits, in a town with not many more than 40,000 people.',
      more: `The two buildings stand on the last empty plots in the centre, a short walk from the boats. A London firm, DRDH Architects, drew them. The library has tall windows towards the harbour, so you can sit indoors with a book and watch the weather happen to somebody else.

Libraries in Norway are free, and not only for borrowing books. People come to do homework, sew, read the papers, learn the language or get warm. Nobody asks what you want there.

In the hall next door you may hear a symphony orchestra one night and a rock band the next. When the wind is up, you can hear a little of the other storm as well, in the breaks.`,
      source: 'https://wallpaper.com/architecture/drdh-architects-new-cultural-block-stormen-is-set-to-raise-bods-cachet',
      at: [-12.25, -4, 2], size: [2.4, 1.8],
    },
    keiser: {
      name: 'Keiservarden, the Emperor’s cairn',
      icon: '⛰️',
      fact: 'The hill behind Bodø, 366 metres high, has a cairn named after the German emperor Wilhelm II, who is said to have climbed it in the 1890s. It is disputed whether he ever did. The view is not disputed: on a clear day you see all the way to Lofoten.',
      more: `The emperor loved Norway and came sailing almost every summer, with a large ship and a larger moustache. A cairn is a heap of stones that marks a top. A sign on the top says that he stood here in 1891. Others say 1899, and some say never.

The people of Bodø go up anyway, before work, after work and in the middle of the night. In 2016 a stone staircase was built, so now there are even fewer excuses.

Once a year, during the Nordland Music Festival, there are concerts on the top. The audience brings coffee, warm clothes and something to sit on. The hall has no roof and no walls, and the lighting is up to the weather.`,
      source: 'https://en.wikipedia.org/wiki/Keiservarden',
    },
    current: {
      name: 'Saltstraumen',
      icon: '🌀',
      fact: 'One of the strongest tidal currents in the world. Four times a day up to 400 million cubic metres of sea squeeze through a gap 150 metres wide. Some say it reaches 20 knots. Whirlpools up to ten metres across spin where the water cannot agree.',
      more: `Why here? Twice a day the Moon’s pull makes the sea rise, and twice it falls. Behind this narrow gap lies a large fjord, and it wants to rise and fall as well. But it is like filling a bathtub through a keyhole: the fjord never quite catches up. The water on one side can stand up to a metre higher than on the other, and the sea runs downhill.

About every six hours the tide turns. For a short while everything is calm, and this is when boats go through. Then the current starts again, the other way.

It is strongest around new moon and full moon, when the Sun and the Moon pull in line. A table tells you the time, almost to the minute, so nobody has to stand and wait. Many do anyway.

Other places in the world claim to be stronger. It depends on how you measure, and nobody wants to swim out and check.`,
      source: 'https://en.wikipedia.org/wiki/Saltstraumen',
      at: [5.7, 6.9, 2.5],
      size: [3.4, 3.4],
    },
    town: {
      name: 'The town that was built twice',
      icon: '🏙️',
      fact: 'On 27 May 1940 German planes bombed Bodø. In a few hours more than half of the houses burned, 15 people died, and 3,500 of the 6,000 inhabitants lost their homes. Almost everything you see in the centre was built after that.',
      more: `Norway had been [at war](war) for seven weeks. The town was made of wood, and the fire did most of the work.

Winter was coming, and help came from the neighbours. In 1941 the Swedish Red Cross paid for a group of wooden houses, so that families would have somewhere to live. The area is still called Svenskebyen, the Swedish Town, and people are fond of it.

The rest was planned from scratch: wide streets, plain blocks, a concrete cathedral with a tower standing by itself. The town hall was finished in 1959, and the rebuilding was declared over. The [railway](railway) from the south arrived soon after.

In 2024 Bodø was a European Capital of Culture, the first one north of the Arctic Circle. The opening show took place on a floating stage in the harbour in February. A storm calmed down just in time, and about 20,000 people came.`,
      source: 'https://nordnorge.com/en/artikkel/will-you-join-us-for-a-stroll-in-the-reconstructed-city-of-bodo/',
      at: [-7.8, -3.9, 2.4],
      size: [4, 3.4],
    },
    museum: {
      name: 'The Aviation Museum',
      icon: '✈️',
      fact: 'Norway’s museum of flying is shaped like a giant propeller. Inside is a [U-2](utwo), the spy plane that made Bodø famous on 1 May 1960. One was meant to land here that day, after a secret flight across the Soviet Union. It never came.',
      more: `The pilot, Gary Powers, took off from Pakistan and was to photograph rockets and factories from more than 20 kilometres up. A Soviet missile brought him down near Sverdlovsk. He survived, and Bodø turned out to be where he had been going.

The Soviet leader Nikita Khrushchev was furious, and warned that airfields used by such planes could be destroyed. In Bodø people read about their own town in newspapers from all over the world.

Powers was later exchanged for a Soviet spy, on a bridge in Berlin. His plane, or what is left of it, is in Moscow. The one in Bodø is another U-2, which the museum went to some trouble to get. It has arrived safely.`,
      source: 'https://en.wikipedia.org/wiki/Norwegian_Aviation_Museum',
      at: [-3.7, 0, 1.6],
      size: [2.8, 2],
    },
    kjerringoy: {
      name: 'Kjerringøy',
      icon: '📚',
      fact: 'A trading post from the 1800s with 15 buildings left as they were. The rich merchant here gave money to a poor young man who wanted to write. The young man was [Knut Hamsun](hamsun). He won the Nobel Prize, and later threw his good name away.',
      more: `The merchant was Erasmus Zahl. Fishermen from the whole district got salt, coffee and rope from him, and paid with their catch, so most of them owed him something. When Hamsun became a writer, he used him as the model for the mighty Mack in several novels. Kjerringøy got to play a small, gossipy place called Sirilund.

Hamsun wrote about hunger, longing and northern summer nights in a way that nobody had done before, and writers all over the world learned from him. He also supported Hitler, before and during the occupation of his own country.

Norwegians have never found a comfortable way to fit those two facts together. Most have stopped trying. They read the books, and they do not forget the rest.`,
      source: 'https://en.wikipedia.org/wiki/Kjerring%C3%B8y_trading_post',
      at: [-1.4, -14.3, 1.8],
      size: [2.8, 2.2],
    },
  },
  topics: {
    hamsun: {
      name: 'Knut Hamsun',
      when: 'Writer, 1859–1952',
      text: 'He grew up poor on Hamarøy, north of Bodø, and wrote Hunger, Pan and Growth of the Soil. He received the Nobel Prize in 1920. In 1943 he gave the medal to Joseph Goebbels, Hitler’s minister of propaganda, and in May 1945 he wrote an admiring obituary of Hitler. After the war a court fined him so heavily that he was nearly ruined. He is among the greatest writers in Norway, and among the greatest disappointments.',
      source: 'https://en.wikipedia.org/wiki/Knut_Hamsun',
    },
    bloodroad: {
      name: 'The Blood Road',
      when: 'Blodveien, 1942–1945',
      text: 'During the war the German occupiers forced prisoners, most of them from Yugoslavia, to build a road near Rognan. Almost 900 came to the camp at Botn, and about half of them died there, of hunger, exhaustion and violence. In July 1943 a prisoner was shot by the road. His brother painted a cross on the rock with his blood. The place is still marked, and more than 1,600 people lie in the Yugoslav cemetery nearby.',
      source: 'https://snl.no/Blodveien',
    },
    railway: {
      name: 'The Nordland railway',
      when: 'Trondheim to Bodø, finished in 1962',
      text: 'Norway’s longest railway, almost 730 kilometres. It crosses the Arctic Circle on a bare mountain, and took some 80 years to finish. The German occupiers were in a hurry during the war and forced thousands of prisoners, most of them from the Soviet Union, to work on it. Very many died of cold, hunger and exhaustion. There are cemeteries for them along the line, and near Rognan a road from the same years is still called [the Blood Road](bloodroad).',
      source: 'https://en.wikipedia.org/wiki/Nordland_Line',
    },
    utwo: {
      name: 'U-2',
      when: 'American spy plane, since 1955',
      text: 'A jet with the long, thin wings of a glider. It flies more than 20 kilometres up, twice as high as an airliner, where the sky is nearly black and the pilot wears a kind of space suit. In the 1950s it was thought to be out of reach of Soviet missiles. That was true until 1 May 1960. And yes, the band from Ireland has the same name.',
      source: 'https://en.wikipedia.org/wiki/Lockheed_U-2',
    },
  },
})
