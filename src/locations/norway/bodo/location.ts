import { defineLocation } from '@/core/types'

// The map runs from Kjerringøy down to Leka and Mo i Rana, so it carries the names of the two regions. The folder keeps the name of the town: it is the key of saved finds.
export default defineLocation({
  name: 'Salten & Helgeland',
  kind: 'area',
  tagline: 'The coast around Bodø and south of it, where the sea runs like a river and the trolls stayed out too late.',
  coords: [67.28, 14.5],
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
    ducks: {
      name: 'Houses for wild ducks',
      icon: '🦆',
      difficulty: 'medium',
      clue: 'On the flat islands furthest out, somebody has built tiny houses, and is waiting for guests.',
      fact: 'On the Vega islands people build little houses for wild eider ducks, and guard them against eagles and otters. The ducks line their nests with their own down. When the chicks have left, the people collect it. It takes around 60 nests to fill one duvet.',
      more: `The duck is wild and can go wherever she likes, so everything is done to please her. In April the houses are cleaned and filled with fresh, dry seaweed. During the nesting season in May and June strangers are kept away, and the keepers move about quietly.

In return the duck plucks the softest feathers from her own breast to keep the eggs warm. She takes the ducklings to sea when they hatch, and leaves the down behind. Cleaning it by hand takes weeks, and a real eiderdown duvet costs thousands of dollars.

This friendship between people and birds is the main reason why the Vega islands have been on UNESCO’s World Heritage List since 2004. Both sides think they own the houses.`,
      source: 'https://hakaimagazine.com/features/the-eider-keepers/',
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
    eaglechild: {
      name: 'The girl on the ledge',
      icon: '🦅',
      difficulty: 'medium',
      clue: 'A small girl is playing outside a farm on a small island. Something with very wide wings is watching.',
      fact: 'On 5 June 1932 three-year-old Svanhild vanished on the island of Leka. She was found hours later, asleep on a ledge high in the mountain, without a scratch to speak of. People said a sea eagle had carried her there. They are still arguing about it.',
      more: `The whole island went out searching. An eagle circling over the mountain made them look up there.

Could it be true? A sea eagle weighs five or six kilos, and usually has trouble with anything much heavier than a big fish. Some zoologists who looked into the case believed it all the same. Experts today say it is impossible. In 1980 a test showed that a child of three could have walked to the place by herself in the time she was gone.

Svanhild lived until 2010, and kept the little dress she had been wearing. She believed the story all her life, but said she could not remember any of it.

Bodø, further north, calls itself the sea eagle capital, and you can often see one from the harbour. Children there are allowed out.`,
      source: 'https://lokalhistoriewiki.no/wiki/Ørnerovet_på_Leka',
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
    cave: {
      name: 'A stage with 9,000 years of practice',
      icon: '🎸',
      difficulty: 'hidden',
      clue: 'There is a big, dark cave on an island far out at sea. Once a year, late in the evening, it is not quiet at all.',
      fact: 'Træna is a group of islands far out at sea with fewer than 500 people. Every July thousands come to a music festival, and the best concert is held in a cave as tall as a ten-storey building. People first moved in there some 9,000 years ago.',
      more: `The cave is called Kirkhelleren, “the church cave”. It is 32 metres high, 20 wide and 45 deep, and sounds like a cathedral. You get there by boat, walk for a quarter of an hour, and sit down on the grass.

Archaeologists have found remains of meals and tools from the Stone Age in the floor. It was a good address: dry, with a view, and fish outside the door.

The islands are so far out that the festival has to bring almost everything by ship, including the audience.`,
      source: 'https://framsenteret.no/the-perfect-spot-for-gatherings-for-10000-years/',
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
    vault: {
      name: 'The mountain that remembers',
      icon: '🗄️',
      difficulty: 'medium',
      clue: 'In the far south, behind the steelworks, there is a door in a mountain. Somebody with glasses is waiting for the post.',
      fact: 'Everything published in Norway must be handed in to the National Library: books, newspapers, radio, records. Much of it is kept inside a mountain in Mo i Rana. Six robot cranes look after 88,000 steel boxes, and put them wherever there is room.',
      more: `No box has a place of its own. It is called chaos storage, and it works very well as long as the computer remembers. A person would need a long holiday afterwards.

The mountain keeps an even eight degrees all year without much help, and paper likes that. The caves are meant to last for centuries.

Mo i Rana was a steel town. When the state cut down its big steelworks in the late 1980s, many people lost their jobs, and a part of the National Library was placed here to bring new ones. The town still makes steel, from scrap.

In the fjord stands Havmannen, the Man from the Sea, by the British artist Antony Gormley. He is made of granite, weighs 60 tonnes and has been looking out over the water since 1995. He has not been handed in.`,
      source: 'https://www.tu.no/feature/88-000-kaoslagrede-stalkasser-og-seks-robotkraner-holder-orden-pa-nasjonens-felles-hukommelse/545345',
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
      at: [-9.75, -11.5, 2], size: [2.4, 1.8],
    },
    coastroad: {
      name: 'The coast road',
      icon: '⛴️',
      fact: 'Kystriksveien, the coast road, runs for 650 kilometres from Steinkjer to Bodø, and at least six times the road simply stops and becomes a ferry. On one of the crossings you pass the Arctic Circle by boat, ideally with a waffle in your hand.',
      more: `There is a faster way, the main road over the mountains. This is the other one, for people who are not in a hurry, and it helps not to be: if you miss the ferry, you wait for the next.

The crossings take from ten minutes to an hour. You drive on board, leave the car, go up to the café and look at mountains. Then a voice says it is time to go back down. For people who live here it is not a cruise, but the way to school, the dentist and the shop.

Cyclists love it too. Near the glacier Svartisen the road disappears into a long tunnel under the mountain.`,
      source: 'https://nasjonaleturistveger.no/en/routes/helgelandskysten',
      at: [-4.7, 19.4, 1], size: [1.8, 4.4],
    },
    circle: {
      name: 'Saltfjellet and the Arctic Circle',
      icon: '🧭',
      fact: 'This bare mountain divides Salten from Helgeland, and the Arctic Circle runs across it. North of the line the sun stays up all night at midsummer. But the line will not stand still: it moves about 14.5 metres further north every year.',
      more: `The Earth leans a little as it goes round the Sun, and the lean changes slowly. The circle follows. The pyramid that marks it does not.

The road crosses at about 680 metres above the sea, next to a visitor centre that looks rather like a flying saucer. On [the train](railway) a voice in the loudspeaker tells you when you are passing the line. Everybody looks out of the window. There is nothing to see, and they are all delighted.

The road was closed every winter until 1968, and snowstorms are still common.

Down in the valley to the north, by the village of Rognan, lies a much darker piece of the same road: [the Blood Road](bloodroad).`,
      source: 'https://en.wikipedia.org/wiki/Saltfjellet',
      at: [9.2, 14.6, 2],
      size: [4.6, 4.4],
    },
    svartisen: {
      name: 'Svartisen',
      icon: '🧊',
      fact: 'The second largest glacier on the Norwegian mainland, about 370 square kilometres. Under 200 metres of its ice there is a laboratory. Researchers melt a cave with hot water, and have to hurry: the ice squeezes it to half the size in a day.',
      more: `The name means “the black ice”. Old, tightly pressed ice is so dark blue that it looks nearly black beside new snow.

A glacier is not a still thing. It is a very slow river, and down there you can study the bottom of it, where it slides over the rock. The laboratory was made in 1992, when tunnels were dug for a power station that runs on water from the glacier. In 2011 a science magazine asked around, and it was named the most claustrophobic laboratory in the world.

One arm, Engabreen, comes down almost to the sea. In 2007 it ended 20 metres above it, lower than any other glacier on the mainland of Europe.`,
      source: 'https://partner.sciencenorway.no/forskningno-glacial-geology-glaciers/worlds-most-claustrophobic-lab/1451112',
      at: [1.2, 14.8, 3.4],
      size: [7, 7],
    },
    sisters: {
      name: 'The Seven Sisters',
      icon: '⛰️',
      fact: 'Seven peaks in a row on the island of Alsten, up to 1,072 metres high. You can walk over all of them in one long day. Every top has a book to write your name in, and if you are in all seven, you get a certificate.',
      more: `Most people need 10 to 15 hours. The fastest is said to have done it in 3 hours and 43 minutes, which leaves little time for the view.

In the legend they are [troll](trolls) sisters, daughters of the king of the Sulitjelma mountains, far inland. They were out on the coast when the horseman Hestmannen came riding after Lekamøya, and ran for their lives. Then the sun rose, and there they stood.

Two of the peaks are called the Twins, and share one place in the row. If you count the names on the map you get six. The walkers count again, and get seven.`,
      source: 'https://en.wikipedia.org/wiki/De_syv_s%C3%B8stre',
      at: [-8.15, 10, 1.9],
      size: [3.4, 4.6],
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
      at: [8.2, -0.6, 2.5],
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
      at: [-5.3, -11.4, 2.4],
      size: [4, 3.4],
    },
    torghatten: {
      name: 'Torghatten',
      icon: '🎩',
      fact: 'A mountain with a hole right through it, 160 metres long. The story says it is a troll king’s hat. A horseman shot an arrow at a girl who had run away from him, the king threw his hat in between, and then the sun came up and turned them all to stone.',
      more: `The horseman is Hestmannen, and the girl is Lekamøya, the maiden of Leka. He was in love; she was not, and she ran south along the coast as fast as she could. When he saw that he would never catch her, he shot. The hat saved her.

But they were [trolls](trolls), and trolls must be home before sunrise. So there they stand, spread over some 200 kilometres of coast: the horseman on the Arctic Circle, the seven sisters in a row, the hat, and the maiden on the island of Leka. People tell the story in many ways, and each island has its own favourite.

The glacier Svartisen, on the way there, takes no part in the story.

Geologists tell another one. Ice and sea wore away the softer rock when the land lay lower than it does today. Now the hole is more than a hundred metres above the water. You can walk through it in ten minutes, and it is always windy.`,
      source: 'https://visithelgeland.com/en/trolls-and-myths-of-helgeland/',
      at: [-8, 16.2, 2.2],
      size: [2.8, 2.4],
    },
    museum: {
      name: 'The Aviation Museum',
      icon: '✈️',
      fact: 'Norway’s museum of flying is shaped like a giant propeller. Inside is a [U-2](utwo), the spy plane that made Bodø famous on 1 May 1960. One was meant to land here that day, after a secret flight across the Soviet Union. It never came.',
      more: `The pilot, Gary Powers, took off from Pakistan and was to photograph rockets and factories from more than 20 kilometres up. A Soviet missile brought him down near Sverdlovsk. He survived, and Bodø turned out to be where he had been going.

The Soviet leader Nikita Khrushchev was furious, and warned that airfields used by such planes could be destroyed. In Bodø people read about their own town in newspapers from all over the world.

Powers was later exchanged for a Soviet spy, on a bridge in Berlin. His plane, or what is left of it, is in Moscow. The one in Bodø is another U-2, which the museum went to some trouble to get. It has arrived safely.`,
      source: 'https://en.wikipedia.org/wiki/Norwegian_Aviation_Museum',
      at: [-1.2, -7.5, 1.6],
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
      at: [1.1, -21.8, 1.8],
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
      text: 'Norway’s longest railway, almost 730 kilometres. It crosses the Arctic Circle on a bare mountain, and took some 80 years to finish. The German occupiers were in a hurry during the war and forced thousands of prisoners, most of them from the Soviet Union, to work on it. Very many died of cold, hunger and exhaustion. There are cemeteries for them along the line.',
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
