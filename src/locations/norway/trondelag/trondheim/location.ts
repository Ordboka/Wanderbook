import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Trondheim',
  kind: 'city',
  tagline: 'Old capital, student town, and the only hill where the hill does the work.',
  coords: [63.43, 10.395],
  was: ['norway/trondheim'],
  secrets: {
    lift: {
      name: 'The bicycle lift',
      icon: '🚲',
      difficulty: 'easy',
      clue: 'Someone is standing at the foot of a steep street, waiting for a push.',
      fact: 'Trampe, opened in 1993, was the world’s first bicycle lift. It pushes you up Brubakken by one foot, while the other stays on the pedal.',
      more: `Jarle Wanwik cycled to work and was tired of arriving sweaty. So he invented a lift: put one foot on a small plate, and it pushes you 130 metres up the hill. Beginners usually fall off.

Trondheim has around 40,000 students, many hills and a lot of bicycles, so it was a good place to start.`,
      source: 'https://en.wikipedia.org/wiki/Trampe_bicycle_lift',
    },
    angel: {
      name: 'The times they are a-changin’',
      icon: '😇',
      difficulty: 'medium',
      clue: 'High on the left tower of the cathedral stands someone who would rather be on tour.',
      fact: 'High on the cathedral stands the archangel Michael, with the face of the singer Bob Dylan. The sculptor Kristofer Leirdal admired him, and saw him as a fighter against war.',
      more: `How did he get up there? The west front was a ruin for centuries. Rebuilding it took from 1905 to 1983, and as few of the old statues were left, modern sculptors had to make new ones. Some of them put in faces they knew.

The angel has stood there since 1969. In 2016 Dylan won the Nobel Prize in Literature.`,
      source: 'https://en.wikipedia.org/wiki/Nidaros_Cathedral_West_Front',
    },
    monk: {
      name: 'The monk in the cathedral',
      icon: '👻',
      difficulty: 'hidden',
      clue: 'In January 1924 a bishop’s wife saw someone who should not have been there. He only walks after dark.',
      fact: 'Marie Gleditsch, the bishop’s wife, saw a monk in the cathedral during a service in 1924. He is one of Norway’s best known ghosts.',
      more: `There really were monks and priests here for centuries, until 1537, when the king in Copenhagen made the country Protestant and closed the monasteries. Gleditsch said that this one had a bloody wound on his neck, and looked furious. After she told her story, others said they had seen him too.`,
      source: 'https://lokalhistoriewiki.no/wiki/Munken_i_Nidarosdomen',
    },
    powder: {
      name: 'May I borrow some gunpowder?',
      icon: '⛵',
      difficulty: 'easy',
      clue: 'A small warship in the bay is looking for a bigger one. Its captain never thinks far ahead.',
      fact: 'Peter Tordenskiold, a sailor from Trondheim, fought a bigger ship for hours in 1714 until he ran out of gunpowder. So he sent a boat to ask the enemy for some. The answer was no, but the captains drank to each other’s health.',
      more: `His name was Peter Wessel, and he was 23. He had sailed up under a false flag to a ship on its way to Sweden, which was at war with Denmark and Norway. Its captain was English, and thought the boat with the white flag had come to surrender.

The king put Wessel on trial for telling the enemy that he was out of powder. He was acquitted, promoted, and later given a new name: Tordenskiold, “thunder shield”.

The battle was off the southern tip of Norway, not here in the fjord. We moved it so that he could be near home.`,
      source: 'https://www.amusingplanet.com/2020/09/the-audacity-of-peter-tordenskjold.html',
    },
    grid: {
      name: 'The map in your head',
      icon: '🐀',
      difficulty: 'hidden',
      clue: 'Across the river from the cathedral, somebody small is eating chocolate for science.',
      fact: 'How do you know where you are? In Trondheim, May-Britt and Edvard Moser let rats look for chocolate crumbs in a box, and found brain cells that mark places in a pattern of hexagons. It won them a Nobel Prize in 2014.',
      more: `They call them grid cells. Each one fires when the rat reaches certain spots, and if you draw all those spots on a sheet of paper you get a neat pattern of triangles and hexagons, like a honeycomb. Nothing on the floor looks like that. The brain makes the pattern itself, and uses it as a map.

The crumbs were there to make the rat visit every corner. The Mosers shared the prize with John O’Keefe, who had found another kind of place-finding cell in 1971.`,
      source: 'https://www.nature.com/articles/514154a',
    },
    karsk: {
      name: 'The coin in the cup',
      icon: '☕',
      difficulty: 'medium',
      clue: 'By a red house south-west of the river, two people are making coffee. It seems to need a coin.',
      fact: 'The local recipe for “karsk”: put a coin in a cup, and pour in coffee until you cannot see it. Then pour in strong, clear spirit until you can. It is a joke, but everybody in Trøndelag, the region around the city, knows it.',
      more: `Elsewhere in Norway the same drink is called “kaffedoktor”, coffee doctor. The spirit was traditionally home-made, which was and is against the law. In 1996 there was a campaign against it, and more than half of the mayors just north of here would not sign.

These days most people buy it legally, and karsk belongs at village parties and hunting trips. In 2018 there was even a Norwegian championship. Our advice: try the coffee.`,
      source: 'https://snl.no/kaffedoktor',
    },
  },
  sights: {
    tram: {
      name: 'The tram that came back',
      icon: '🚋',
      fact: 'In 1988 the city council closed the trams. In 1990 supporters had started a company, repaired the track and got one line running again. It still climbs from the centre to the woods at Lian, and is usually called the northernmost tram line in the world.',
      more: `About 20,000 people rode on the last day, 12 June 1988. Then the rails in the centre were torn up. But the people on the hill of Byåsen did not like their new buses, and started “Friends of the Gråkall Line”. The council said yes to them with 42 votes against 40.

The line is 8.8 kilometres long. It starts at St. Olavs gate and ends by a small lake, at the edge of the forest called Bymarka. In winter people get on with skis.

The record used to belong to Arkhangelsk in Russia, until its trams stopped in 2004.`,
      source: 'https://en.wikipedia.org/wiki/Trondheim_Tramway_controversy',
    },
    rockheim: {
      name: 'Rockheim',
      icon: '🎸',
      fact: 'Norway’s museum of pop and rock lives in an old grain store by the harbour. A glass box covered in record sleeves was put on the roof, with 13,000 small lamps inside. When it opened in 2010, people could change the colours with their phones.',
      more: `Inside there is one room for each decade since the 1950s, and you can have a go yourself: play the guitar, mix like a DJ or spray some graffiti that nobody will be angry about.

Trondheim takes its rock seriously. There is even a word for the local kind, “trønderrock”: loud guitars, sung in the dialect.`,
      source: 'https://en.wikipedia.org/wiki/Rockheim',
    },
    ringve: {
      name: 'Ringve, the house of instruments',
      icon: '🎻',
      fact: 'Victoria Bachke came from Russia, married the owner of this farm, and collected musical instruments from all over the world. She bargained so hard that antique dealers in Copenhagen are said to have warned each other when she was in town.',
      more: `Her finest catch is a harpsichord from the 1700s, which she brought home from Paris in 1953. The museum had opened the year before, and she ran it until she died in 1963. There are around 1,500 instruments now.

Long before that, this was the childhood home of the sailor Peter Tordenskiold. You can find him out in the bay, short of gunpowder. The garden around the house is the university’s botanical garden.`,
      source: 'https://ringve.no/en/history',
      at: [15.8, -13.1, 1.5],
      size: [3, 2.6],
    },
    milan: {
      name: 'Lerkendal stadium',
      icon: '⚽',
      fact: 'This is the home of the football club Rosenborg. In December 1996 the team had to win away against the mighty AC Milan. They did, 2–1, with a header by Vegard Heggem, and Milan were out of the Champions League.',
      more: `Rosenborg (RBK for short) was started in 1917 by about a dozen local boys. From 1992 to 2004 it won the Norwegian league 13 times in a row, which was lovely in Trondheim and rather dull everywhere else.

After the night in Milan they met Juventus in the quarter-finals. That is where the fairy tale ended.`,
      source: 'https://en.wikipedia.org/wiki/History_of_Rosenborg_BK',
    },
    tower: {
      name: 'The Tyholt tower',
      icon: '🍕',
      fact: 'The Tyholt tower has a restaurant near the top that slowly turns, so everyone gets the view in the end.',
      more: `It is a radio tower from the mid-1980s, 124 metres tall. The restaurant sits 74 metres up and needs an hour for one full turn, so the sensible thing is to order dessert.`,
      source: 'https://en.wikipedia.org/wiki/Tyholt_Tower',
    },
    holm: {
      name: 'Munkholmen',
      icon: '🏖️',
      fact: 'Munkholmen, “the monk’s island”, has been an execution ground, a monastery, a fortress and a prison. Now it is where Trondheim goes to swim.',
      more: `Before the city was founded in 997, chieftains put the heads of their enemies on stakes here. Then came the monks, around 1100, who built one of the first monasteries in Norway.

The best known prisoner was Peder Griffenfeld. He had been the most powerful man in Denmark-Norway after the king, was accused of treason, and sat here for 18 years.`,
      source: 'https://en.wikipedia.org/wiki/Munkholmen',
    },
    dora: {
      name: 'Dora, the submarine bunker',
      icon: '🎳',
      fact: 'Dora was built as a German submarine bunker [during the war](war), with five docks and room for seven boats. Today it stores archives and library books, and has housed a bowling alley.',
      more: `From Norway the submarines could reach the convoys that carried supplies across the Atlantic and to the Soviet Union. How many the bunker could hold depends on whom you ask: the big Norwegian encyclopedia says seven, others say as many as 16. The roof is 3.5 metres of concrete and steel. Much of the hard work was done by prisoners of war.

After 1945 people wanted it gone, but it was simply too solid. Thick walls that keep an even temperature turned out to be just right for old paper.`,
      source: 'https://snl.no/Dora_I_og_II',
    },
    nidaros: {
      name: 'Nidaros Cathedral',
      icon: '⛪',
      fact: 'The northernmost medieval cathedral in the world, built over the grave of [Saint Olav](olav). It took 230 years, from 1070 to 1300.',
      more: `In the Middle Ages this was one of Northern Europe’s most important places of pilgrimage. People walked for weeks through forests and over mountains to pray at the silver shrine of the king. The old paths are marked trails again, and the one from Oslo is 643 kilometres long.

Pilgrims carry a passport and collect stamps on the way. By tradition they walk three times around the cathedral before they go in. After 643 kilometres, what is another lap?

It burned several times and stood half ruined for centuries. When Norway was becoming a nation again in the 1800s, rebuilding it became a matter of pride. Norway’s kings and queens are blessed here when they begin their reign.`,
      source: 'https://pilegrimsleden.no/en/articles/nidarosdomen',
      at: [-1.9, 2.1, 5.5],
      size: [5, 3.8],
    },
    bridge: {
      name: 'The old town bridge',
      icon: '🌉',
      fact: 'The red gates are called “the Portal of Happiness”. The first bridge here was finished in 1685, and this one is from 1861.',
      more: `Coming into town was once a serious matter. There was a guard house, a toll house on each bank and an iron gate in the middle, and the city gate stood until 1816. The red portals held machinery that lifted part of the bridge to let boats through.

The nickname comes from a waltz about the river, by Oskar Hoddø. One story says he wrote it on the bridge one night in April 1940, the month the Germans came. He joined [the resistance](war), and was executed in 1943. Everybody in Trondheim can sing it.`,
      source: 'https://lokalhistoriewiki.no/wiki/Gamle_Bybro',
      at: [2.18, 0.06, 2.2],
      size: [2.5, 1.2],
    },
    wharves: {
      name: 'The wharves',
      icon: '🛶',
      fact: 'Warehouses on wooden legs in the river, so that grain, salt, sugar and fish could be hoisted straight out of the boats. The oldest are from the 1700s.',
      more: `Trondheim was Norway’s first capital in Viking times, called Nidaros after the river Nid. Later it lived from trade in fish, timber and copper from the mines at Røros.

The street behind the wharves runs on two levels, with a slope and a row of trees in between. The trees were there to catch sparks, so that a fire in the town would not reach the goods. In 1841 a large fire was stopped just there.

In the 1930s the city architect wanted to swap the wharves for modern blocks of flats. Luckily they are still here.`,
      source: 'https://no.wikipedia.org/wiki/Kj%C3%B8pmannsgata_(Trondheim)',
      at: [3.9, -3.2, 2.2],
      size: [3.6, 4],
    },
    bakklandet: {
      name: 'The motorway that never came',
      icon: '🏡',
      fact: 'Crooked little wooden houses where workers and craftsmen lived. Today it is all cafés, cobblestones and bicycles.',
      more: `In 1965 the city planned to tear much of it down for a motorway with four lanes. People protested for years, and some moved into the houses to stop the bulldozers. In the early 1980s the plan was shelved.

We cannot prove that a cat was in charge. We have our suspicions.`,
      source: 'https://en.wikipedia.org/wiki/Bakklandet',
      at: [6.9, -4, 1.4],
      size: [2.6, 4.2],
    },
  },
})
