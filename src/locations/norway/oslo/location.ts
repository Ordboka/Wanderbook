import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Oslo',
  kind: 'city',
  tagline: 'A capital with a forest at one end and a fjord at the other. The tram goes to both.',
  coords: [59.913, 10.74],
  secrets: {
    tiger: {
      name: 'Tigerstaden',
      icon: '🐅',
      difficulty: 'easy',
      clue: 'Someone stripy waits outside the central station.',
      fact: 'Oslo is nicknamed Tigerstaden, the Tiger City. In a poem from 1870 the writer [Bjørnstjerne Bjørnson](bjornson) used a tiger for the cold, dangerous town. Oslo took it as a compliment, and put a bronze tiger by the station.',
      more: `In the poem a horse fights a tiger, and the tiger wins. The horse is the countryside, honest and strong. The tiger is the city, which eats people. At the time thousands were moving here from the farms to look for work, and many of them had a hard time.

The statue is newer. It was made for the city’s 1,000th birthday in 2000.`,
      source: 'https://en.wikipedia.org/wiki/Tigerstaden',
    },
    sauna: {
      name: 'Boil, leap, repeat',
      icon: '🧖',
      difficulty: 'medium',
      clue: 'One of the rafts in the harbour is steaming.',
      fact: 'Floating saunas line the harbour, and people jump from them into the fjord all year round. In January the water is a few degrees above zero.',
      source: 'https://www.visitoslo.com/en/activities-and-attractions/activities/sauna/',
    },
    spruce: {
      name: 'A tree for London',
      icon: '🎄',
      difficulty: 'hidden',
      clue: 'Among all the trees north of the city, one is already dressed for a journey. Easier to spot at night.',
      fact: 'Every year since 1947 Oslo has sent London a Christmas tree for Trafalgar Square, as thanks for help [during the war](war). It is a spruce from the woods around the city.',
      more: `When Germany invaded in 1940, King Haakon and the government escaped to London. From there the king spoke to his people on BBC radio, which Norwegians listened to in secret, because radios had been forbidden.

The tree is usually more than 20 metres tall. It is lit in the Norwegian way, with plain white lights.`,
      source: 'https://en.wikipedia.org/wiki/Trafalgar_Square_Christmas_tree',
    },
    glove: {
      name: 'The town goes here',
      icon: '🧤',
      difficulty: 'medium',
      clue: 'A very large hand near the fortress is pointing at the ground. It has a plan.',
      fact: 'In August 1624 most of Oslo burned down. King [Christian IV](christian4) had the town rebuilt beside his fortress, and named it [Christiania](kristiania) after himself. A bronze glove from 1997 points at the spot he chose. Oslo got its old name back in 1925.',
      more: `Wooden houses had let the fire run from door to door. In the new town the king wanted brick or stone, and streets 15 metres wide, so that a fire could not easily jump across. Brick was expensive, and not everybody obeyed.

The streets still make a neat grid of squares, called Kvadraturen. The story goes that the king put his finger down and said that the town should lie here. The glove stands on the old square, Christiania torv, and the finger is still at it.`,
      source: 'https://www.nasjonalmuseet.no/en/guide/architecture_folder/architecture/515/',
    },
    general: {
      name: 'The general has flippers',
      icon: '🐧',
      difficulty: 'medium',
      clue: 'Somebody short, in black and white, is waiting by a sentry box below the palace.',
      fact: 'The Norwegian King’s Guard has a king penguin for a mascot: Major General Sir Nils Olav. He lives at Edinburgh Zoo in Scotland, and inspects the soldiers when they visit. He was knighted in 2008 and became a general in 2023.',
      more: `It began when the guards performed in Edinburgh in 1961, and a young officer, Nils Egelien, grew very fond of the zoo’s penguins. In 1972 the guards adopted one. They have come back with a promotion on many of their visits since.

The present general is the third penguin with the name. He has never served in Oslo, so this visit is our own invention. The guards are real, and stand outside the palace day and night.`,
      source: 'https://en.wikipedia.org/wiki/Nils_Olav',
    },
    prawns: {
      name: 'Lunch, with thieves',
      icon: '🦐',
      difficulty: 'easy',
      clue: 'A little fishing boat below the City Hall has something pink on board.',
      fact: 'Fishermen sell fresh prawns straight from their boats at the pier below the City Hall. You buy a bag, sit down on the quay and peel them yourself. The gulls know the routine.',
      source: 'https://www.visitoslo.com/no/div/fishing-boats-with-fresh-shrimp-and-fish',
    },
  },
  sights: {
    opera: {
      name: 'The Opera House',
      icon: '🎶',
      fact: 'The Opera House rises straight out of the fjord, and its marble roof is a public square. Anyone may walk to the top, at any hour.',
      more: `It opened in 2008 and was designed by the Norwegian architects [Snøhetta](snohetta). The white stone is marble from Carrara in Italy, the same place that Michelangelo got his from. It is meant to look like ice drifting ashore.

The idea of a roof for everybody comes from allemannsretten, “everybody’s right”: in Norway anyone may walk freely in forests and mountains, no matter who owns them.`,
      source: 'https://en.wikipedia.org/wiki/Oslo_Opera_House',
    },
    jumper: {
      name: 'The Holmenkollen ski jump',
      icon: '🎿',
      fact: 'People have jumped on skis at Holmenkollen since 1892, when the winning jump was 21.5 metres. Modern jumpers fly more than six times as far, with the whole city below their skis.',
      more: `Ski jumping was invented in Norway, and the competitions here are among the oldest in the world. Around 15,000 people came to the first one.

The hill has been rebuilt again and again. This version is from 2010, and the official first jump was made by a woman, Anette Sagen, who had fought for women to be allowed to compete. Under the jump is a ski museum from 1923, the oldest of its kind.`,
      source: 'https://en.wikipedia.org/wiki/Holmenkollbakken',
    },
    bells: {
      name: 'The City Hall',
      icon: '🔔',
      fact: 'The tower of the City Hall has 49 bells. They play every hour, from seven in the morning to midnight, and everything from [Grieg](grieg) to pop.',
      more: `The largest bell weighs four tonnes, the smallest 14 kilos. Together they are called a carillon, and somebody has it as their job to play it. In summer there is a concert every Sunday, and you can listen for free from anywhere nearby.

Every year on 10 December the [Nobel Peace Prize](nobel) is handed out in the great hall.`,
      source: 'https://www.oslo.kommune.no/english/oslo-city-hall/the-carillon-at-oslo-city-hall/',
    },
    scream: {
      name: 'The Munch museum',
      icon: '😱',
      fact: '[Edvard Munch](munch) felt “an infinite scream passing through nature” one evening above the [Oslofjord](oslofjord), and painted it. The tall museum with the bent top is named after him, and leans out over the same water.',
      more: `He made several versions, in paint, crayon and print. One hangs in the National Museum nearby, where thieves took it on the opening day of the 1994 Winter Olympics and left a note: “Thanks for the poor security.” Another was stolen from the old Munch Museum in 2004. Both came back.

The person in the picture is probably not screaming, but covering the ears against a scream from outside.`,
      source: 'https://en.wikipedia.org/wiki/The_Scream',
    },
    palace: {
      name: 'The Royal Palace',
      icon: '👑',
      fact: 'Norway is one of Europe’s younger monarchies: the people voted in 1905 to have a king. The king works here, and the park around the palace is open to everybody, day and night.',
      more: `The palace was built for a king who hardly used it. [Karl Johan](karljohan) was a French general under Napoleon who was chosen as heir to the Swedish throne, and so became king of Norway too when [the two countries joined](union). He died before it was finished in 1849.

On 17 May 1814 Norway got its constitution. The birthday party is for the children: tens of thousands of them walk past the palace with flags and brass bands, school by school, while the royal family waves from the balcony. About a hundred schools take part, so there is a lot of waving. There is no military parade, but there is a lot of ice cream.`,
      source: 'https://en.wikipedia.org/wiki/Royal_Palace,_Oslo',
      at: [-6.6, -4.2, 2.6],
      size: [4.6, 4.6],
    },
    akershus: {
      name: 'Akershus fortress',
      icon: '🏰',
      fact: 'A castle from around 1300, built to protect the city. It has been besieged many times, mostly by Swedes, and never taken by force.',
      more: `In 1624 most of Oslo burned down. King [Christian IV of Denmark and Norway](christian4) had the city moved to just below these walls, where the guns could protect it, and named it [Christiania](kristiania) after himself. It only got its old name, Oslo, back in 1925.

The fortress was also a prison. Its most famous guest was the thief Ole Høiland, who had robbed the national bank. He was kept in a cage of thick planks, and in September 1839 he got out through a tunnel he had dug himself. During [the occupation](war) the Germans held the fortress and executed resistance members here. A museum inside tells that story.`,
      source: 'https://en.wikipedia.org/wiki/Akershus_Fortress',
      at: [-1.7, 7.4, 2.2],
      size: [2.4, 2.8],
    },
    barcode: {
      name: 'Barcode',
      icon: '🏙️',
      fact: 'Until recently this was a container port with a motorway in front. Around the year 2000 Oslo decided to turn its harbour into a “fjord city”, with homes, offices, beaches and art. These towers were among the first to go up.',
      more: `The traffic went into a tunnel under the sea, and the containers moved further out. Then came the Opera House, the library and the Munch museum, all in a row along the water. The work goes on, and you can walk nearly the whole way along the harbour.

Why there are gaps between the towers, and what the diggers found underneath, is told in Bjørvika. The door is right here.`,
      source: 'https://en.wikipedia.org/wiki/Barcode_Project',
      at: [11.4, 5.8, 2.8],
      size: [3.6, 1.8],
    },
    karljohan: {
      name: 'Karl Johans gate',
      icon: '🎺',
      fact: 'The main street, from the railway station up to the palace. The parliament, the National Theatre and the old university all stand along it.',
      more: `In front of the theatre stand statues of the writers [Henrik Ibsen](ibsen) and [Bjørnstjerne Bjørnson](bjornson). They were friends, then fell out for years, and in the end became family: in 1892 Ibsen’s son Sigurd married Bjørnson’s daughter Bergliot.

The statues went up when the theatre opened in 1899, while both men were still alive to have opinions about them.`,
      source: 'https://en.wikipedia.org/wiki/Karl_Johans_gate',
      at: [-2.8, -1.1, 1.3],
      size: [2.4, 1.6],
    },
    islands: {
      name: 'The ferry to the islands',
      icon: '⛴️',
      fact: 'A ferry on an ordinary bus ticket takes you from the City Hall to islands with beaches, tiny wooden cabins and the ruins of a monastery.',
      more: `The boats go all year, more often in summer. You can hop from island to island on the same ticket while it lasts, and swim at most of the stops.

The islands have a place of their own on this map. Look for the three cabins and the little lighthouse, a bit further out.`,
      source: 'https://en.wikipedia.org/wiki/Hoved%C3%B8ya',
      at: [-7.5, 13.9, 1.1],
      size: [3.2, 2.6],
    },
    grorud: {
      name: 'The Grorud valley',
      icon: '🏢',
      fact: 'About one in five people in Oslo lives in this valley. In 1950 it still had 40 working farms. Then the city needed homes, and up came the blocks of flats.',
      more: `The first blocks came in the 1950s, and most of the rest in the 1960s and 1970s, with a metro line for each side of the valley. Families moved in from cramped old flats in the city, and suddenly had a bathroom and a balcony.

Later many people came from much further away. In some of these neighbourhoods more than half were born abroad, or have parents who were. The forest starts just above the top blocks: most people here can walk to it in less than 15 minutes.`,
      source: 'https://no.wikipedia.org/wiki/Groruddalen',
    },
    maridal: {
      name: 'The lake in the tap',
      icon: '🚰',
      fact: 'Turn on a tap in Oslo and nine times out of ten the water comes from here, Maridalsvannet. That is why nobody may swim or fish in it. The ducks have not been told.',
      more: `It is the largest lake in Oslo, and up to 44 metres deep. The ban also covers the lakes and streams that run into it, and the city owns the shores to keep them clean.

The water is treated before you drink it. What is not needed runs out at the southern end and becomes the river [Akerselva](akerselva).`,
      source: 'https://no.wikipedia.org/wiki/Maridalsvannet',
    },
    marka: {
      name: 'The forest',
      icon: '🌲',
      fact: 'Two thirds of Oslo is forest, called “marka”. You can take the metro there with skis on your shoulder.',
      more: `A law from 2009 protects the forest from houses and roads. During the oil crisis in 1973, when driving was banned at weekends, [King Olav V](olav5) went skiing like everybody else: he took his skis and the train up to the hills. A photo of him holding out money for his ticket is one of the best loved pictures in Norway.

There are over 2,600 kilometres of ski tracks, around 100 of them lit in the evening, and small cafés that sell waffles and hot blackcurrant juice deep in the woods.

Going out for no particular reason, on foot or on skis, is called “å gå på tur”. It may be the closest thing Norway has to a national religion.`,
      source: 'https://en.wikipedia.org/wiki/Oslomarka',
      at: [-2.8, -21.6, 2.9],
      size: [8, 6],
    },
  },
  topics: {
    akerselva: {
      name: 'The Akerselva',
      when: 'The river that made Oslo',
      text: 'Only about ten kilometres long, but it falls steeply from a lake in the forest down to the fjord. That power drove sawmills and later Norway’s first big factories. It also splits the city in two: workers to the east, the wealthy to the west. The difference in income and even in life expectancy can still be measured.',
      source: 'https://en.wikipedia.org/wiki/Akerselva',
    },
    nesodden: {
      name: 'Nesodden',
      text: 'The peninsula in the middle of the inner Oslofjord, straight across the water from the city. Many of those who live there take the boat to work.',
      source: 'https://en.wikipedia.org/wiki/Nesodden',
      coords: [59.809, 10.656],
      across: 70,
    },
  },
})
