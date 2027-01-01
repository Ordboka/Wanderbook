import { defineLocation } from '@/core/types'

// The whole region is on this map, so it carries the region's name. The folder keeps the name of the town: it is the key of saved finds.
export default defineLocation({
  name: 'Varanger',
  kind: 'area',
  also: ['Kirkenes', 'Vadsø', 'Vardø'],
  tagline: 'The far corner of Norway, around Kirkenes, Vadsø and Vardø: giant crabs, a very strict river, and neighbours who live two hours in the future.',
  coords: [69.7, 30.0],
  was: ['norway/kirkenes'],
  secrets: {
    crab: {
      name: 'The crab that walked in',
      icon: '🦀',
      difficulty: 'easy',
      clue: 'Red, spiky, and it crossed a border without showing a passport.',
      fact: 'In the 1960s Soviet scientists moved red king crabs from the Pacific to the sea near Murmansk, to start a new fishery. The crabs did not stay put. In 1977 the first was recorded in Norway, and now the fjords here are full of them.',
      more: `The crabs had come a long way. They travelled across the whole of Russia, and flying them turned out to work best. Imagine finding the first one in your net: with its legs stretched out a big crab can measure 1.8 metres.

It is a mixed blessing. The crab eats almost everything on the sea floor, and nobody quite knows what it will do to life there. But it is also delicious, and restaurants on the other side of the world pay well for it.

Visitors go on “crab safari”. In winter that means a snowmobile across the frozen fjord, a hole in the ice, and dinner coming up through it.`,
      source: 'https://en.wikipedia.org/wiki/Red_king_crab',
    },
    tree: {
      name: 'The best-dressed tree in Norway',
      icon: '🌳',
      difficulty: 'medium',
      clue: 'In a star-shaped fortress, five soldiers look after something with leaves.',
      fact: '[Vardø](vardo) is too cold and windy for trees. But at the fortress stood one small rowan, “the only tree in Vardø”, and every autumn it was wrapped up against the winter. It still gave up in 2002. Kindergarten children planted the next one.',
      more: `The rowan was planted in front of the commandant’s house in the 1950s. For about fifty years it was packed in before every winter, and unpacked every spring.

The new tree arrived in 2004, and these days a few gardens in town have rowans too. Hopeful people, in Vardø.

The fortress has one of the smallest garrisons you will ever see: a commander and four soldiers.`,
      source: 'https://arcticnorway.com/experience/culture-and-attractions/vardohus-fortress/',
    },
    stone: {
      name: 'Drop the stone',
      icon: '🪨',
      difficulty: 'medium',
      clue: 'It is a very small river. Do not even think about it.',
      fact: 'This little river is the border between Norway and Russia. You may not throw anything over it, or even chat with somebody on the other side. In June 2026 three tourists were fined 8,000 kroner each, for throwing stones.',
      more: `Touching the border posts can also cost you money. One woman was fined for putting her hand across.

The border is almost 198 kilometres long and was drawn in 1826. Before that the two countries shared this land, and the [Sámi](sami) people, who had lived here the longest, moved freely across it.

For many years people from both sides crossed to shop, play football and visit friends. After Russia’s full-scale invasion of Ukraine in 2022 most of that ended. The rules about stones are older, and still the same.`,
      source: 'https://www.thebarentsobserver.com/news/swedes-fined-for-throwing-stones-into-russia/452459',
    },
    hut: {
      name: 'Who is watching whom?',
      icon: '🔭',
      difficulty: 'medium',
      clue: 'Somebody on the bird island has very good binoculars and has not turned round yet.',
      fact: 'Up to 100,000 sea birds crowd onto the small island of Hornøya: puffins, guillemots, kittiwakes. An architects’ office in [Vardø](vardo), run by birdwatchers, designs wooden huts so that people can enjoy them without being blown into the sea.',
      more: `Puffins spend the winter far out at sea. In spring they come back to the same cliff, and usually to the same partner. Thousands of pairs nest here. The guillemots do without a nest: they lay a single egg straight on the bare rock.

Hornøya is the easternmost point of Norway, if you leave out the islands far out in the Arctic Ocean. The boat from Vardø takes about ten minutes. Wear a hat. This is not because of the cold.`,
      source: 'https://nasjonaleturistveger.no/en/our-designers2/architects/biotope',
    },
    trade: {
      name: 'Moja på tvoja',
      icon: '🐟',
      difficulty: 'medium',
      clue: 'Two men, one fish, one sack of flour, and not a word in common. Yet.',
      fact: 'For about 150 years Russian [Pomors](pomor) sailed here with flour and went home with fish. To bargain, both sides made up a language in between: Russenorsk. One name for it was “moja på tvoja”, roughly “mine in yours”.',
      more: `Russenorsk had only a few hundred words, about half of them Norwegian and most of the rest Russian. Almost all are about fish, flour, weather, prices and drinking tea. You could sell a cod in it, but hardly write a love letter.

What makes it unusual is that neither side was the boss. Most mixed languages of this kind grew up where one people ruled over another. Here two equals met halfway.

The trade ended with the Russian Revolution, and the language died with it.`,
      source: 'https://en.wikipedia.org/wiki/Russenorsk',
    },
    chapel: {
      name: 'Room for a few more?',
      icon: '☦️',
      difficulty: 'medium',
      clue: 'A house of logs by a salmon river in the west. It is a church, whatever it looks like.',
      fact: 'The chapel in Neiden is about 3.5 metres long and wide inside, and is called the smallest church in Norway. It belongs to the Skolt Sámi, who are Orthodox Christians. A Russian monk is said to have consecrated it in 1565.',
      more: `The logs you see are probably from the 1800s, and there are 16 painted icons inside. In summer a service is held here. It is wise to come early.

The Skolt [Sámi](sami) lived from fishing, hunting and reindeer on land that now lies in three countries. Then the borders were drawn, in 1826 and later, straight through their families and their grazing land. Most ended up on the other side. In Neiden others moved in, and for a long time few people here would say aloud that they were Skolt Sámi.

The chapel was never given up. Today Neiden has a Skolt Sámi museum too, and people are working to keep the language going. Only a few hundred still speak it.`,
      source: 'https://arkitekturguide.uit.no/items/show/1098',
    },
    village: {
      name: 'They forgot the soup',
      icon: '🏚️',
      difficulty: 'hidden',
      clue: 'A small village on the far side of the fjord. Something is boiling over.',
      fact: 'In 1944 the retreating German army [burned nearly every house in Finnmark](burning). The fishing village of Hamningberg was spared. The soldiers left in such a hurry, people say, that pots were still cooking on the stoves.',
      more: `That is why you can still see here what the whole coast once looked like: wooden houses from the 1800s, facing the sea.

Peace was harder on Hamningberg than war. The village had no good harbour for bigger boats, and in the 1960s the state paid people to move away. By 1965 nobody lived here all year.

But they never quite let go of the houses. Every summer families come back, light the stoves, and fill the village again.`,
      source: 'https://thehiddennorth.com/hamningberg-norways-arctic-ghost-town/',
    },
    newyear: {
      name: 'Happy New Year, times three',
      icon: '🎆',
      difficulty: 'hidden',
      clue: 'A heap of stones where three countries meet. Bring a watch, in the dark.',
      fact: 'Norway, Finland and Russia meet at one heap of stones, and each has its own time. In winter it is ten in Norway when it is eleven in Finland and midnight in Russia. So on 31 December there are three chances to say Happy New Year.',
      more: `The cairn, Treriksrøysa, was put up in 1846, deep in the forest at the southern end of the Pasvik valley. You can walk there from the Norwegian side.

What you cannot do is walk round it. Three steps would take you through three countries, and two of them would like you to use an official crossing.

Clocks are odd up here because the map is. Kirkenes lies farther east than Istanbul, but keeps the same time as Paris.`,
      source: 'https://www.atlasobscura.com/places/treriksroysa',
    },
  },
  sights: {
    posts: {
      name: 'Whose post is it?',
      icon: '🚧',
      fact: 'These posts mark the border between Norway and Russia, and they stand in pairs. Yellow with a black top is Norwegian, red and green is Russian. The border itself runs halfway between them, and nobody but you can see it.',
      more: `On land the two posts of a pair stand just four metres apart, in a strip eight metres wide that is kept clear of trees. Along the rivers each country has its post on its own bank, and the line runs in the water between them.

There are 396 border marks in all, along almost 198 kilometres. Most of the way there is no wall and hardly any fence: only the posts, and cameras and soldiers you may not notice.

Look for one more colour at the heap of stones where three countries meet. The blue and white post there is Finnish.`,
      source: 'https://www.politiet.no/en/english/border-crossings/the-norwegian-russian-border/',
      at: [12.1, 11.1, 1.5], size: [1.6, 2.8],
    },
    snowhotel: {
      name: 'The Snowhotel',
      icon: '🛏️',
      fact: 'The first Snowhotel in Kirkenes was built in 2006. Builders inflate huge balloons, blow snow over them, and let the air out: what is left is a bedroom. Inside it is about minus four degrees, however cold it gets outdoors.',
      more: `You sleep in a thick sleeping bag on a bed of ice, and artists carve the walls. Snow is full of air, so it keeps the cold out much as a duvet does: when it is minus thirty outside, minus four feels almost cosy.

The classic snow hotel melts every spring and is built again the next winter. There is now also a part that is kept frozen by machines all year, for people who like to put on a woolly hat in July.`,
      source: 'https://www.snowresortkirkenes.com/snow-hotel-365',
    },
    quay: {
      name: 'The end of the line',
      icon: '🚢',
      fact: 'The [Coastal Express](hurtigruten) from Bergen has turned round in Kirkenes since 1908. It takes about six days to get here, with 34 ports along the way. By now you are farther east than Istanbul, and north of nearly everything.',
      more: `The ships carry travellers, but also parcels, tomatoes, bicycles and spare parts for tractors. For many small places along the coast the ship was the only road for most of a century.

Signs in town were written in two alphabets: КИРКЕНЕС is Kirkenes, in Russian letters. They went up in the friendly years after the Cold War, to welcome neighbours who came to shop. In 2026 the road authorities decided that Russian road signs here should come down.`,
      source: 'https://www.hurtigruten.com/en/ports/kirkenes',
      at: [3.1, 1.2, 1.7], size: [1.3, 3.6],
    },
    town: {
      name: 'The town that went underground',
      icon: '🏘️',
      fact: 'Almost every house here is younger than 1945. Kirkenes was one of the most bombed towns in Europe: more than 300 air raids, and over 1,000 alarms. People ran down into Andersgrotta, a shelter blasted out of the rock.',
      more: `German troops used the town as a base for their attack on Murmansk, so Soviet planes came again and again. When the Germans withdrew in October 1944, they burned most of what was left. In many places only the brick chimneys still stood.

Soviet soldiers reached the town on 25 October. Kirkenes was the first town in Norway to be free, more than six months before the rest of the country, and there is a monument here to thank them.

Today Kirkenes is the main town on the south side of [Varanger](varanger). You can still visit Andersgrotta. Bring a jacket.`,
      source: 'https://www.visitnorway.com/listings/andersgrotta-bomb-shelter-ww-2/139005/',
      at: [-1.5, 1.4, 2], size: [5.4, 4],
    },
    mine: {
      name: 'Born in the mountain',
      icon: '⛏️',
      fact: 'In the autumn of 1944 about 3,500 people refused to be sent away from their homes. They moved into a tunnel in the Bjørnevatn iron mine, and lived there in the dark for weeks. Babies were born inside, before the war here ended.',
      more: `The tunnel belonged to [Sydvaranger](sydvaranger), the mine that Kirkenes grew up around. The German army had ordered everybody to leave, and was [burning the towns](burning) behind it. Going into the mountain was a way of saying no.

Soviet soldiers arrived on 25 October. People walked out into the daylight, and the Norwegian flag went up the same day, for the first time in years.

Seventy years later, those who had been children in the tunnel came back as guests of honour when it was made a protected monument.`,
      source: 'https://www.thebarentsobserver.com/society/historic-war-tunnel-preserved/268248',
      at: [-3.4, 8.9, 2.2], size: [3.4, 3],
    },
    vadso: {
      name: 'Vadsø, and those who walked here',
      icon: '🛷',
      fact: 'In the 1800s hungry families from Finland and northern Sweden came north to Vadsø, where there was fish and work. They are called [Kvens](kven). At one time they were about six in ten of the people here, and Finnish was the language of the street.',
      more: `“Terve!”, “Bures!”, “God dag!”: that is hello in Kven, Sámi and Norwegian. In 1977 a monument to the newcomers was unveiled in front of the church. The kings of Norway and Sweden and the president of Finland all came to do it.

The thin red mast on the island is a stopover. On the way to the North Pole in May 1926, the airship Norge was tied to it. Two years later the airship Italia called here too. Nobody has parked an airship since, but the town has looked after the mast, just in case.`,
      source: 'https://lokalhistoriewiki.no/wiki/Kvensk_innvandring_til_%C3%98st-Finnmark',
      at: [-5.7, -14.6, 1.9], size: [5, 2.8],
    },
    radar: {
      name: 'The big white balls',
      icon: '📡',
      fact: 'Under these domes in [Vardø](vardo) stand the Globus radars of the Norwegian Intelligence Service. They follow satellites and scrap in space, and keep an eye on the north. Some neighbours had trouble with their television: the football players came in pairs.',
      more: `There have been radars here since the 1950s, built in close cooperation with the USA. The domes keep snow and wind off the machinery.

Russia is about 50 kilometres away across the water, and does not like them at all. In a small town that is a strange thing to have at the end of the street.

As for the football: the Intelligence Service paid for cable television, and by 2017 it had been laid to 159 houses. The military says the radars are not dangerous to those who live next door.`,
      source: 'https://www.thebarentsobserver.com/security/radars-on-missile-watch-disturb-tv-signals-in-norways-northeasternmost-town/106621',
      at: [15.15, -17.15, 1.5], size: [1.2, 1.7],
    },
    steilneset: {
      name: 'Ninety-one lights',
      icon: '🕯️',
      fact: 'A memorial to the 91 people who were put to death [for witchcraft](witchtrials) in this region in the 1600s. A long, dark corridor has one small window and one lamp for each of them, with the story of who they were.',
      more: `Most were women, and 14 were men. They were neighbours, fishermen’s wives and servants, and some were Sámi. The texts by the lamps come from the court records, so you can read what they were accused of: raising a storm, or making a cow sick.

Beside the corridor stands a house of dark glass. Inside, a flame burns on an empty steel chair, and great mirrors bend over it like judges.

It was built in 2011 by [an architect and an artist](makers) at the place where the executions are thought to have been carried out. Most people come out very quiet.`,
      source: 'https://en.wikipedia.org/wiki/Steilneset_Memorial',
      at: [9.2, -14.9, 1.3], size: [3.6, 0.9],
    },
    fortress: {
      name: 'Good morning, Sun',
      icon: '☀️',
      fact: 'In [Vardø](vardo) the sun is gone for about two months. On the first day it shows itself again, late in January, the star-shaped fortress Vardøhus fires two cannon shots to greet it, and all the schoolchildren get the rest of the day off.',
      more: `There has been a fortress in Vardø since about 1300, to show the neighbours in the east where Norway ended. The present one, shaped like an eight-pointed star, is from the 1730s.

It has hardly ever fired in anger. Its cannons are for good news: the national day, royal birthdays, and the sun.`,
      source: 'https://en.wikipedia.org/wiki/Vard%C3%B8hus_Fortress',
      at: [7.9, -18.25, 1.7], size: [2.6, 2.2],
    },
  },
  topics: {
    varanger: {
      name: 'Varanger',
      when: 'The land around the Varangerfjord',
      text: 'The north-eastern corner of Norway, on both sides of a wide fjord that opens towards Russia. On the north side lies the Varanger peninsula, with Vadsø, Vardø and the old village of Hamningberg. On the south side lies Sør-Varanger, “South Varanger”, with Kirkenes, the Pasvik valley and the border. Neighbours are far apart up here: the road from Kirkenes round the fjord to Vardø is more than 200 kilometres long.',
      source: 'https://en.wikipedia.org/wiki/Varangerfjord',
      coords: [70.1, 29.6],
      across: 330,
      area: true,
    },
    pomor: {
      name: 'The Pomors',
      when: 'Sailors from the White Sea',
      text: 'Russians from the coast around Arkhangelsk. The name means “people by the sea”. Every summer from the 1700s until the Russian Revolution they came to Northern Norway with rye flour, timber and rope, and swapped them for fish. For people living where grain will not grow, their flour could be the difference between a good winter and a hungry one. Vardø was the capital of the trade: at times a hundred Russian ships lay in the harbour.',
      source: 'https://en.wikipedia.org/wiki/Pomor_trade',
    },
    kven: {
      name: 'The Kvens',
      when: 'A people of three languages',
      text: 'Families from Finland and northern Sweden who settled along this coast from the 1500s onwards, to farm, fish and work in the mines. In towns like Vadsø you could hear Kven, Sámi and Norwegian in the same street. For a long time the state wanted everybody to speak only Norwegian. Today the Kvens are recognised as a national minority, and since 2005 Kven has counted as a language of its own, not a kind of Finnish.',
      source: 'https://en.wikipedia.org/wiki/Kvens',
    },
    sydvaranger: {
      name: 'Sydvaranger',
      when: 'Iron mine, founded in 1906',
      text: 'The iron mine that made a tiny church village into a town. People came from all over the north to work here: Norwegians, Sámi, Finns, Swedes and [Kvens](kven). The ore went by train to the harbour, on one of the northernmost railways in the world. The mine closed in the 1990s, opened again in 2009, and went bankrupt in 2015. As of 2026, new owners hope to start it once more.',
      source: 'https://en.wikipedia.org/wiki/Sydvaranger',
    },
    burning: {
      name: 'The burning of Finnmark',
      when: 'Autumn 1944',
      text: 'When the Soviet army advanced, the German army pulled back and destroyed everything it could, so that nobody could use it: about 11,000 homes, along with schools, churches, hospitals and boats. Tens of thousands of people were forced to leave. Many hid in caves and under turf roofs through the winter instead. After the war they came home to ashes, and built the north again, in simple, solid and very colourful houses.',
      source: 'https://en.wikipedia.org/wiki/Liberation_of_Finnmark',
    },
    witchtrials: {
      name: 'The witch trials in Finnmark',
      when: '1600s',
      text: 'Few people lived here, yet these were among the harshest witch hunts in Europe. A sudden storm in 1617 drowned many fishermen, and frightened people blamed storms and lost boats on witchcraft. Prisoners were tortured until they confessed, and made to name others. The worst winter was that of 1662 and 1663. Nobody was guilty, because nobody can do what they were killed for.',
      source: 'https://en.wikipedia.org/wiki/Steilneset_Memorial',
    },
    makers: {
      name: 'Zumthor and Bourgeois',
      when: 'An architect and an artist',
      text: 'Peter Zumthor from Switzerland is known for quiet buildings of wood and stone, where the light does most of the talking. Louise Bourgeois, born in Paris in 1911, made sculptures about fear, memory and family, among them giant spiders. She was in her nineties when she drew the burning chair. It was her last large work, and she died in 2010, the year before it was finished.',
      source: 'https://www.dezeen.com/2012/01/03/steilneset-memorial-by-peter-zumthor-and-louise-bourgeois/',
    },
  },
})
