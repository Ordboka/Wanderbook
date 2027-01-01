import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Bjørvika',
  kind: 'area',
  tagline: 'Oslo moved the motorway under the fjord, and put a library, an opera and a beach where it used to be.',
  coords: [59.9088, 10.7524],
  pin: [7.7, 4.45, 0.3],
  secrets: {
    kayak: {
      name: 'Today’s catch',
      icon: '🛶',
      difficulty: 'easy',
      clue: 'Somebody small and orange is paddling about with an empty net.',
      fact: 'On Sundays all year round, volunteers from Fjord CleanUP meet somewhere along the Oslo fjord to gather rubbish: some on foot, some diving, some by kayak. Afterwards they warm up in a sauna tent and share burgers.',
      more: `For most of the 1900s this was a container port, and few people would have thought of swimming in it. The water is a good deal cleaner now, and people bathe right in the middle of the city.

Rubbish still finds its way in, and somebody has to go and fetch it. The volunteers clean two of the city’s rivers as well, before the rubbish gets this far.`,
      source: 'https://www.fjordcleanup.no/',
    },
    wrecks: {
      name: 'Not another one',
      icon: '⚓',
      difficulty: 'medium',
      clue: 'The digger only wanted to make a hole for a new building.',
      fact: 'Builders here kept hitting ships. At least nine old boats turned up under the site of the Barcode towers, and more have been found around the bay: the largest collection of old wrecks in Norway. The clay had kept the wood in fine shape.',
      more: `This was Oslo’s harbour for about 500 years, until the town moved in the 1600s. Boats sank, burned or were simply left here. Then the bay slowly filled in, and the clay closed over them and kept the air out.

Each time, the machines had to stop while archaeologists moved in with brushes and measuring tapes. Many of the ships were small traders of 10 to 12 metres. One of the best kept, called Barcode 6, was built in 1595 or a little later.`,
      source: 'https://sciencenorway.no/archaeology-history-oslo/this-ship-part-found-in-norway-is-much-older-than-archaeologists-first-thought/2390210',
    },
    icebath: {
      name: 'Hats on, in we go',
      icon: '🥶',
      difficulty: 'medium',
      clue: 'Three people on the city beach are dressed for winter, but only from the ears up.',
      fact: 'Operastranda is a beach of sand laid out in the middle of the capital in 2021. Many Norwegians bathe all year round, and call it isbading, “ice bathing”. The hat stays on: it keeps your head warm while the rest of you regrets everything.',
      more: `The trick is to breathe slowly, keep the first dips short, and never go alone. Then comes the good part: a sauna, a flask of something hot, and feeling superior for the rest of the day.

Along the quay at Sørenga there is a sea bath as well, 190 metres long, with room to swim in salt water between the blocks of flats. It is free, and open in winter too.`,
      source: 'https://www.visitnorway.com/listings/operastranda-in-bj%c3%b8rvika/227895/',
    },
    soil: {
      name: 'Fifty farms in one field',
      icon: '🌾',
      difficulty: 'medium',
      clue: 'A wheelbarrow is parked by a tiny field. It is waiting for friends.',
      fact: 'Losæter is a small farm beside the city’s motorway tunnel. In June 2015 farmers walked through Oslo with wheelbarrows of soil from more than 50 farms all over Norway, and made one field of it. Grain grows there, and becomes bread in the bakehouse.',
      more: `It began in 2011 as an artwork by the group Futurefarmers, who asked what a city might need besides offices. Their answer was an oven that everybody can share. It is still here, and so is the field.

In 2016 the artists sent old kinds of grain back towards where farming began. A wooden rescue boat from the 1890s set sail from Oslo with the seeds on board, bound for Istanbul.`,
      source: 'https://www.e-flux.com/announcements/28683/flatbread-society-soil-procession-and-declaration-of-land-use-oslo/',
    },
    future: {
      name: 'See you in 2114',
      icon: '📜',
      difficulty: 'hidden',
      clue: 'By the library, someone sits beside five very small trees, waiting for a book.',
      fact: 'Every year one famous author gives the library a text that nobody may read before 2114. A thousand young spruces were planted in the forest outside Oslo in 2014. When all 100 texts are in, the trees will become the paper they are printed on.',
      more: `Future Library was thought up by the Scottish artist Katie Paterson. Margaret Atwood from Canada wrote the first text, and among the others are Han Kang from South Korea and [Karl Ove Knausgård](knausgard) from Norway. Each author walks into the forest to hand over the manuscript, and may reveal nothing but the title.

The texts lie in the Silent Room at the top of the library, in a hundred glass drawers, one for each year. Take off your shoes, look at them, and go home not knowing. Hardly anyone who works on the project will live to see how it ends.`,
      source: 'https://en.wikipedia.org/wiki/Future_Library_project',
    },
    queen: {
      name: 'The queen’s favourite story',
      icon: '🦁',
      difficulty: 'hidden',
      clue: 'Someone left a book open by the pond in the old town. After dark, its owner comes back.',
      fact: '[Queen Eufemia](eufemia) of Norway loved adventure stories. Around 1303 she had a French one put into Swedish verse: Sir Ivan saves a lion from a dragon, and the lion follows him ever after. She was buried in the church whose ruins stand here.',
      more: `She ordered three such tales, and they are still called the Eufemia songs. They are among the oldest novels, so to speak, in any Scandinavian language. She may have meant them for the Swedish duke who was to marry her daughter Ingeborg. The girl was about two years old at the time.

The main street of today’s Bjørvika is called Dronning Eufemias gate, Queen Eufemia’s Street. It leads almost to the door of the new library.`,
      source: 'https://en.wikipedia.org/wiki/Eufemiavisorna',
    },
  },
  sights: {
    mother: {
      name: 'The Mother',
      icon: '🌧️',
      fact: 'This is The Mother, by the British artist [Tracey Emin](emin). She is nine metres of bronze, kneeling with her back to the museum and holding gently around something we cannot see. [Edvard Munch](munch) lost his own mother when he was five.',
      more: `When the new Munch museum was planned, the city held a competition for a sculpture on the pier beside it. Emin won. She has loved Munch’s pictures since she was young, and they are a big part of why she became an artist.

The sculpture weighs about 18 tonnes and came by ship from London in five pieces. It was unveiled in June 2022, on a pier named after Munch’s sister Inger. The idea was to give his spirit some company.`,
      source: 'https://www.munch.no/en/about/the-mother-at-inger-munchs-pier/',
    },
    shelies: {
      name: 'She Lies',
      icon: '🧊',
      fact: 'She Lies is a floating sculpture of steel and glass by the Italian artist Monica Bonvicini, moored outside the Opera since 2010. It turns with the tide and the wind, so nobody ever sees quite the same one twice.',
      more: `It looks like drifting ice, and that is the point. Bonvicini built it after a painting from the 1820s, The Sea of Ice by [Caspar David Friedrich](friedrich), where a ship is crushed among great slabs of ice.

A painted iceberg stays put. This one is about 12 metres tall, floats on the fjord, and mirrors the city from a new side each time you look.`,
      source: 'https://en.wikipedia.org/wiki/She_Lies',
    },
    deichman: {
      name: 'The Deichman library', icon: '📚', at: [-5.7, -12.7, 2.6], size: [2.9, 2.2],
      fact: 'Oslo’s main library opened in 2020, and its top floor leans 18 metres out over the square. Inside are books, a cinema, a sound studio and corners to hide in. You need no ticket, and nobody asks what you came for.',
      more: `The library is named after Carl Deichman, who owned an ironworks and a great many books. He left them to the people of the town, and in 1785 the doors opened to everybody.

The new building has the opera in front of it, so the architects made it lean and fold to get out of the way. At night it glows like a lantern. For the famous books that no one may open, look around outside.`,
      source: 'https://www.dezeen.com/2020/07/02/deichman-bjorvika-library-atelier-oslo-lundhagem/',
    },
    stage: {
      name: 'The stage under the sea', icon: '🩰', at: [-5.4, -9.3, 2.9], size: [7.4, 4.6],
      fact: 'What you see of the Opera House is only the top. Beneath the main stage the machinery goes down 16 metres below sea level, and 16 lifts can raise a forest, a castle or a whole ballet up into the light.',
      more: `The sets for the next act can wait down there while the singers finish this one.

The sloping white roof is marble from Italy and granite from Norway, and the public walks on it. On the west side the marble slides right down into the fjord, like a beach made of stone. The tower in the middle hides the ropes and the scenery. It is dressed in aluminium with a pattern of small bumps, taken from old weaving. Opera and ballet share the house.`,
      source: 'https://dok.statsbygg.no/wp-content/uploads/2023/10/nyOperaEngelsk.pdf',
    },
    sun: {
      name: 'The Munch museum', icon: '🌞', at: [-0.3, -2.4, 5], size: [2.4, 3],
      fact: '[Edvard Munch](munch) painted more than screams. His picture The Sun is so big that it came to this museum by barge in 2021. A crane lifted it to the sixth floor, and in through a slot in the wall that was then closed for good.',
      more: `The slot was 60 centimetres wide and just over 7 metres tall. Two giant pictures went through it, both made for a competition to decorate the university’s great hall around 1910. Some of his largest canvases measure up to 50 square metres.

Munch left almost everything he had to the city of Oslo when he died in 1944. The museum now looks after nearly 28,000 of his works. The pictures can never move out the way they came in.`,
      source: 'https://www.munch.no/en/our-collection/munchs-largest-paintings-have-to-be-lifted-through-the-museum-wall/',
    },
    tunnel: {
      name: 'The motorway under the fjord', icon: '🚗', at: [-13.4, 8.4, 0.1], size: [3.6, 6.5],
      fact: 'A motorway used to cut the city off from the water. In 2010 it moved into a tunnel on the bottom of the fjord, with three lanes each way. The view was given back to people without engines.',
      more: `Most tunnels are dug. This one was delivered. Six concrete pieces, each about 112 metres long, were cast in a dry dock near Bergen on the west coast and towed around the whole of southern Norway. The pieces had names, after people who worked on the job. In Oslo they were sunk into place, end to end.

The whole tunnel is 1,100 metres, and 675 of them lie on the seabed. It was the first of its kind in Norway.`,
      source: 'https://no.wikipedia.org/wiki/Bj%C3%B8rvikatunnelen',
    },
    barcode: {
      name: 'The gaps in Barcode', icon: '🏙️',
      fact: 'The name of these towers is no accident: look at them from the fjord and think of a price tag. People feared they would be a wall. So there was a rule: slim houses, and at least 12 metres of nothing between them, to let light and glimpses of the fjord through.',
      more: `The nothing is the clever part. Without the gaps, the city behind would have lost the fjord completely. Several of the houses are also lower on the side facing the water.

Not everybody was won over. More than 30,000 people signed a petition, and in a survey in 2007 seven out of ten in Oslo were against it. The last tower was finished in 2016. The row is on a good many postcards now.

Behind it lie the tracks from the central station. A white footbridge called Akrobaten, “the acrobat”, takes you across.`,
      source: 'https://en.wikipedia.org/wiki/Barcode_Project',
    },
    salt: {
      name: 'SALT', icon: '🎪',
      fact: 'These wooden frames are fish racks. In the far north, cod has been hung on them to dry in the wind for ages, and dried fish was Norway’s first big export. Here the racks hold up an art festival, with concerts, food and a sauna.',
      more: `SALT began in 2014 on a beach at Sandhornøya, an island above the [Arctic Circle](arcticcircle). It was meant to be nomadic: put up the racks, make art, move on. Then it came to Oslo, and has stayed on this quay for years.

The biggest sauna has room for over a hundred people, so do not expect silence. In 2021 the city gave SALT its artist award. No fish were harmed during the concerts. They were already dry.`,
      source: 'https://www.salted.no/about-english',
    },
    oldtown: {
      name: 'The first Oslo', icon: '👑', at: [12.3, 5.6, 0.7], size: [2.8, 1.8],
      fact: 'These low walls were St Mary’s, the king’s own church. In 1314 King Håkon V decided that its priest should keep the royal seal “for eternity”. The kingdom’s paperwork moved in, and Oslo slowly became the capital.',
      more: `Eternity turned out to be a couple of hundred years. The church burned in 1523 and was torn down not long after. In 1624 the whole wooden town burned too, and the king moved it across the bay. The old town became fields, then railway yards.

Today it is the Medieval Park. The pond shows roughly where the fjord came in at the time. The king and his queen, [Eufemia](eufemia), were buried in the church, and bones believed to be theirs now rest at Akershus castle.`,
      source: 'https://no.wikipedia.org/wiki/Mariakirken_i_Oslo',
    },
  },
  topics: {
    emin: {
      name: 'Tracey Emin',
      when: 'British artist, born 1963',
      text: 'Emin makes art out of her own life, with nothing tidied away. She became famous in the 1990s, not least for showing her own unmade bed in a gallery. She has admired Munch since she was a teenager, and in 2021 their pictures hung side by side in the new museum in Oslo.',
      source: 'https://www.whitecube.com/news/tracey-emin-unveils-largest-work-to-date',
    },
    eufemia: {
      name: 'Queen Eufemia',
      when: 'Queen of Norway, about 1280–1312',
      text: 'She came from Rügen, an island on the German coast of the Baltic, and married the future King Håkon V in 1299. She had three romances of knights and love put into Swedish verse. Her daughter Ingeborg’s son became king of both Norway and Sweden, at the age of three.',
      source: 'https://en.wikipedia.org/wiki/Euphemia_of_R%C3%BCgen',
    },
    friedrich: {
      name: 'Caspar David Friedrich',
      when: 'German painter, 1774–1840',
      text: 'He painted small people in front of enormous nature: fog, mountains, moonlight, ice. The Sea of Ice shows a wreck almost hidden under broken slabs. He never saw the Arctic. He studied ice on the river Elbe instead, and the picture was still unsold when he died.',
      source: 'https://en.wikipedia.org/wiki/The_Sea_of_Ice',
    },
    knausgard: {
      name: 'Karl Ove Knausgård',
      when: 'Norwegian writer, born 1968',
      text: 'He wrote six thick novels about his own life, called My Struggle, and told almost everything. They were read all over the world, and argued over at home by the relatives who are in them. His text for the Future Library is the one thing he is not telling.',
      source: 'https://en.wikipedia.org/wiki/Karl_Ove_Knausg%C3%A5rd',
    },
  },
})
