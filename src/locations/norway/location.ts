import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Norway',
  kind: 'country',
  within: 'europe',
  code: 'NO',
  tagline: 'Long, steep and mostly outdoors. Pick a county, or poke at the scenery.',
  coords: [62, 9],
  secrets: {
    ship: {
      name: 'The coastal express',
      icon: '🚢',
      difficulty: 'easy',
      clue: 'Somebody has been sailing up and down this coast since 1893.',
      fact: 'The coastal route, today between Bergen and Kirkenes, has carried post, fish and people since 1893. In 2011 Norwegian TV showed the whole voyage live, for 134 hours.',
      more: `The coast is long, broken and stormy, and in the 1800s a letter from the south could take weeks to reach the north. The captain Richard With offered to sail to a timetable all year round, also through the dark winter, and made the first trip in 1893, from Trondheim to Hammerfest.

The ships are known as [Hurtigruten](hurtigruten), “the fast route”. They still call at 34 ports, some of them in the middle of the night, with cargo, locals and tourists on board together.`,
      source: 'https://en.wikipedia.org/wiki/Hurtigruten',
    },
    reindeer: {
      name: 'Outnumbered',
      icon: '🦌',
      difficulty: 'easy',
      clue: 'In the far north, most of the locals have antlers.',
      fact: 'Finnmark, in the far north, has far more reindeer than people. Herding them is a [Sámi](sami) way of life, and the herds move between winter plateaus and summer coasts.',
      more: `The herds follow the food: lichen under the snow inland in winter, fresh grass by the sea in summer. Families follow the herds, today with snowmobiles, drones and GPS as well as dogs. Every calf gets a pattern of small cuts in its ears that shows who owns it. In most of the Norwegian herding area only Sámi may own reindeer.`,
      source: 'https://en.wikipedia.org/wiki/Reindeer_herding',
    },
    cod: {
      name: 'Fish on the line',
      icon: '🐟',
      difficulty: 'easy',
      clue: 'The laundry in Lofoten smells odd.',
      fact: 'Every winter cod swim to the Lofoten islands to spawn, and are hung on wooden racks until the wind has dried them hard. This is [stockfish](stockfish), and it has been sold abroad for around a thousand years.',
      more: `No salt is used, only cold, dry air. The fish loses most of its water and keeps for years, which made it perfect food for long sea voyages. Vikings ate it, and in the Middle Ages it was Norway’s most important export, shipped south through Bergen by the [Hanseatic merchants](hansa).

Italy is still a big customer. The dried heads go to Nigeria, where they are used in soups.`,
      source: 'https://en.wikipedia.org/wiki/Stockfish',
    },
    slowtv: {
      name: 'Seven hours of train',
      icon: '📺',
      difficulty: 'medium',
      clue: 'The most watched train window in the country crosses the mountains between Oslo and Bergen.',
      fact: 'In 2009 the public broadcaster [NRK](nrk) showed a seven-hour train ride from Bergen to Oslo, in full. More than a million Norwegians tuned in at some point, and “slow TV” was born.',
      more: `The railway itself is worth seven hours. It opened in 1909 after a long fight with rock and snow, and climbs to 1,237 metres above the sea, across a mountain plateau where the snow can stay until summer.

NRK went on to show a coastal voyage, a night of knitting and many hours of burning firewood.`,
      source: 'https://en.wikipedia.org/wiki/Slow_television',
    },
    troll: {
      name: 'Not a rock',
      icon: '🧌',
      difficulty: 'medium',
      clue: 'One of the boulders in Dovre has a nose. Boulders like that do not care for sunlight.',
      fact: 'Trolls are the big, old and not very clever creatures of Norwegian folklore. Sunlight turns them to stone, which explains a good many mountains.',
      more: `The stories were told by firesides for centuries. In the 1840s [Peter Christen Asbjørnsen](moe) and Jørgen Moe travelled around and wrote them down, much like the Brothers Grimm in Germany. Artists such as [Theodor Kittelsen](kittelsen) later gave the trolls their look: mossy, long-nosed, and easy to mistake for a hillside.

Place names still remember them, from Trolltunga (“the troll’s tongue”) to Trollveggen (“the troll wall”).`,
      source: 'https://en.wikipedia.org/wiki/Troll',
    },
    harry: {
      name: 'Harryhandel',
      icon: '🥓',
      difficulty: 'medium',
      clue: 'Follow the traffic at the south-east corner. They are not going for the view.',
      fact: 'Norwegians drive to Sweden to fill the car with cheaper bacon, sweets and soda. It is called “harryhandel”, roughly “tacky shopping”, and nearly everyone does it.',
      more: `Food is expensive in Norway, partly because tolls protect small farms in a country where only about three per cent of the land can be farmed. Sugar, tobacco and alcohol are heavily taxed too. So shopping centres have grown up just across the Swedish border, full of Norwegian cars.

“Harry” was once an ordinary, English-sounding name. In slang it came to mean somebody without taste.`,
      source: 'https://en.wikipedia.org/wiki/Harry_(derogatory_term)',
    },
    cheese: {
      name: 'The great cheese fire',
      icon: '🧀',
      difficulty: 'hidden',
      clue: 'A tunnel far up north is smoking, and it smells of caramel.',
      fact: 'In January 2013 a lorry with about 27 tonnes of [brown cheese](brunost) caught fire in a tunnel in Tysfjord. Sugar and fat burn very well: it took days to go out.',
      source: 'https://www.npr.org/blogs/thetwo-way/2013/01/23/170057690/burning-cheese-closes-norwegian-road-for-days',
    },
    hessdalen: {
      name: 'The Hessdalen lights',
      icon: '✨',
      difficulty: 'hidden',
      clue: 'Wait for dark, then watch the valleys south-east of Trondheim.',
      fact: 'Strange lights have been reported over the Hessdalen valley for decades. An automatic measuring station has watched the sky since 1998, and not everything has been explained.',
      more: `The lights can be white, yellow or red, and hang still for minutes or shoot across the valley. In the early 1980s people reported them up to 20 times a week. Some turned out to be cars or planes. For the rest there are several theories, including glowing gas and electricity from the rock, but no agreed answer.`,
      source: 'https://en.wikipedia.org/wiki/Hessdalen_lights',
    },
    longship: {
      name: 'The Viking short cut',
      icon: '🛡️',
      difficulty: 'easy',
      clue: 'By the stormiest corner of the west coast, a dragon is waiting for better weather.',
      fact: 'The sea off the [Stad](stad) headland is so rough that sailors avoided it by hauling their boats over the land behind, on rolling logs. The low pass they used is still called Dragseidet, from the word for dragging.',
      more: `Stad is where the [North Sea](northsea) meets the [Norwegian Sea](norwegiansea), and nothing out there breaks the wind. Viking ships were light for their size and had a shallow keel, so a crew could drag one over a low neck of land. People did it in other places along the coast too.

The idea never went away. After years of stops and starts over the price, the contract for a ship tunnel through the same peninsula was signed in 2026. It will be 1.7 kilometres long and big enough for the coastal express, and the digging is due to start in 2027.

And the horned helmets? They were made popular by 19th-century artists and opera costumes. No Viking helmet with horns has ever been found.`,
      source: 'https://www.fjordnorway.com/en/see-and-do/dragseidet',
    },
    cabin: {
      name: 'The sunny wall',
      icon: '🍊',
      difficulty: 'medium',
      clue: 'On the high plateau south of the railway a family is on holiday. They will move, but only when the sun does.',
      fact: 'Norway has more than 450,000 holiday cabins for 5.6 million people. At Easter many go there to ski, eat oranges and sit against the “solvegg”: the wall that gets the most sun.',
      more: `A classic cabin, a “hytte”, is small and wooden and far from everything. Older ones have no running water, and the toilet is a shed outside. Many new ones have heated floors and fast internet, and people argue about whether that still counts.

Easter is also crime season. Ever since a novel about a train robbery was launched with great noise just before Easter in 1923, Norwegians have read detective stories in the holiday. Dairies even print short mysteries on the milk cartons.`,
      source: 'https://www.lifeinnorway.net/norway-cabin-culture/',
    },
    string: {
      name: 'How long is a coast?',
      icon: '🧶',
      difficulty: 'medium',
      clue: 'Someone left their knitting on a rock in the Norwegian Sea. That is a lot of yarn.',
      fact: 'Follow the edge of every fjord and island, and Norway’s coast is about 100,000 kilometres long. That is enough to go round the Earth two and a half times.',
      more: `Drawn as a simple outline, the coast is only a few thousand kilometres. Add the fjords and bays, and the mainland alone reaches almost 29,000. The islands do the rest: there are well over 200,000 of them, depending on how small a rock you are willing to count.

A coast has no single true length. The shorter your ruler, the more corners you can measure, and the longer it gets. When Norway was measured again with better maps in 2011, the coast grew, although nobody had added any.`,
      source: 'https://www.scandinaviastandard.com/t-norway-100915-km-coastline-two-half-times-earth/',
    },
  },
  sights: {
    platform: {
      name: 'Troll A',
      icon: '🎤',
      fact: 'Troll A stands in the [North Sea](northsea) and brings up gas. At 472 metres from foot to top it is the tallest structure ever moved. In 2006 the singer Katie Melua gave a concert inside one of its legs, 303 metres below the sea.',
      more: `Most of the platform is a concrete base with four hollow legs that reaches 303 metres down to the seabed. It was built near land and towed out to sea, standing up, in 1995.

It also helps explain modern Norway. [Oil and gas](oil) turned a country of fishermen, farmers and sailors into one of the richest in the world.`,
      source: 'https://en.wikipedia.org/wiki/Troll_A_platform',
    },
    galdhopiggen: {
      name: 'Galdhøpiggen',
      icon: '🏔️',
      fact: 'The roof of Norway, and of all Northern Europe: 2,469 metres above the sea. It is named after a farm in the valley below, and is less difficult than it looks.',
      more: `The first known climbers reached the top in 1850. Today families walk up in summer, often with a rope and a guide across the glacier. At the top there is a small hut that sells drinks and postcards. The mountain once had its own post office.

The first hut up there, from 1888, was taken by a storm in 1919. Storms took the next two as well. The one you see is from 1975, made of stone and glass, and still holding on.

It stands in Jotunheimen, “the home of the giants”, which has a place of its own inside Innlandet, the county with the elk. Ask there about the neighbour who was taller for a while.`,
      source: 'https://en.wikipedia.org/wiki/Galdh%C3%B8piggen',
      at: [-13.71, 7.9, 2.3],
      size: [1.6, 1.4],
    },
    sognefjord: {
      name: 'Sognefjorden',
      icon: '🛶',
      fact: 'A fjord is a valley carved by ice and filled by the sea. This is the longest in Norway: about 205 kilometres. It is 1,308 metres deep: stack four Eiffel Towers on the bottom, and only the last few metres stick out.',
      more: `Again and again in the last two and a half million years, glaciers slid down old river valleys and scraped them deep, far below sea level. When the ice melted, the ocean moved in. Near the mouth the ice was thinner and dug less, so fjords are often shallow at the entrance and deepest inside.

For most of history the water was the road. People rowed to church, to weddings and to war.`,
      source: 'https://en.wikipedia.org/wiki/Sognefjord',
      coords: [61.1, 5],
      size: [0.9, 0.9],
    },
    northcape: {
      name: 'The North Cape',
      icon: '🧭',
      fact: 'A 307-metre cliff where Europe seems to end. Next stop: Svalbard, and then the North Pole, about 2,100 kilometres away.',
      more: `It is famous as the northernmost point of Europe, but it cheats a little. The low headland next door, Knivskjelodden, sticks out about 1.5 kilometres further. And both are on an island, so the northernmost point of the mainland is somewhere else again.

People mostly come for the midnight sun. From the middle of May to the end of July it sinks towards the sea in the north, changes its mind, and climbs again. The steel globe on the edge of the cliff was put up in 1978.

How people got up here before there was a road, and which king signed a stone, you can find out inside Finnmark, under Nordkapp & Hammerfest.`,
      source: 'https://en.wikipedia.org/wiki/North_Cape_(Norway)',
      at: [7.75, -20.05, 1.45],
      size: [1.6, 1.3],
    },
    arctic: {
      name: 'The Arctic Circle',
      icon: '☀️',
      fact: 'North of this line the sun does not set at midsummer, and does not rise at midwinter.',
      more: `The Earth leans about 23 degrees. In June the north leans towards the sun, so the far north stays in the light all day and night. In December it leans away. The further north you go, the longer it lasts: in Tromsø the midnight sun shines for about two months.

Warm water from the Atlantic keeps the coast free of ice, so people live here in cities, at the same latitude as northern Alaska.

On the coastal ships the crossing is celebrated on deck. King Neptune, god of the sea, climbs aboard and pours ice water down the neck of anybody brave enough. Afterwards there is something warming to drink.`,
      source: 'https://en.wikipedia.org/wiki/Arctic_Circle',
      coords: [66.56, 13],
      size: [2.4, 0.8],
    },
    border: {
      name: 'The long border',
      icon: '🦌',
      fact: 'Sweden is the neighbour for about 1,630 kilometres, the longest border either country has. In the forest it is a cleared strip, on the mountains a row of stone cairns. There are no passport checks, least of all for reindeer.',
      more: `The line was agreed in 1751, after surveyors had spent years working out where it ran. Most of the cairns that were built then are still standing. In the empty mountains it mostly follows the water: rain that falls on one side runs down to Norway, and on the other side to Sweden.

The [Sámi](sami) and their herds had been moving across these mountains long before anybody drew a line. An extra agreement the same year gave them the right to keep crossing it with their reindeer.

Further north Norway also has a border with Finland, and a short one with Russia. That one is a different story: you need papers, and there are guards.`,
      source: 'https://en.wikipedia.org/wiki/Norway%E2%80%93Sweden_border',
      coords: [64.75, 14.35],
      size: [1.2, 1.4],
    },
  },
  rewards: {
    anthem: {
      name: 'Ja, vi elsker',
      wait: 'A very tall flagpole, and no flag. It comes when everything in Norway is found.',
      icon: '🎵',
      fact: 'The national song was sung in public for the first time in the [Eidsvoll](eidsvoll) building, on 17 May 1864. The [Storting](storting) made it official only in 2019. Until then everybody had just agreed.',
      more: `[Bjørnstjerne Bjørnson](bjornson) wrote the words, and his cousin Rikard Nordraak the tune. It has eight verses, but people usually sing the first and the last two. The first one is not about kings or battles. It is about a land that rises out of the sea, furrowed and weathered, with its thousand homes.

Eidsvoll was chosen because the constitution was fifty years old that day. It was written and signed in the same house, in the spring of 1814.

Nordraak gave no speed. The choir leader made it a march. Bjørnson himself called it a hymn, and is said to have protested more than once when people sang it too fast.`,
      source: 'https://snl.no/Ja,_vi_elsker_dette_landet',
      at: [-8.52, 12.85, 3.6],
      size: [0.8, 0.8],
    },
  },
  topics: {
    nansen: {
      name: 'Fridtjof Nansen',
      when: 'Explorer, scientist and helper, 1861–1930',
      text: 'He crossed Greenland on skis, drifted across the Arctic Ocean in the ship Fram, and was a pioneer in the study of nerves and of ocean currents. Then he began a third career. After the First World War he helped hundreds of thousands of prisoners get home, and invented the “Nansen passport” for refugees who no longer had a country. About 450,000 people got one. He received the Nobel Peace Prize in 1922.',
      source: 'https://www.nobelprize.org/prizes/peace/1922/nansen/facts/',
    },
    stavechurch: {
      name: 'Stave churches',
      when: 'Wooden churches, mostly from 1100–1350',
      text: 'While much of Europe built in stone, Norwegians built in wood, like the shipbuilders they were. “Staves” are the tall posts that carry the roof. Dragons’ heads look out from the gables, next to the crosses, and the walls are painted with tar, so you can smell the church before you see it. There were probably a thousand or more. Only 28 medieval ones are left in Norway, the oldest nearly 900 years old.',
      source: 'https://www.worldhistory.org/article/1609/stave-churches-norways-national-treasures/',
    },
    nisse: {
      name: 'The nisse',
      when: 'The farm’s smallest worker',
      text: 'A little bearded man in grey wool and a red cap, who lives in the barn. Treat him well and the horses shine. Forget him and things go missing. When Santa Claus came to Norway he was simply added to the family: he is called “julenissen”, the Christmas nisse.',
      source: 'https://en.wikipedia.org/wiki/Nisse_(folklore)',
    },
    trolls: {
      name: 'Trolls',
      when: 'Residents of hills, by night',
      text: 'In Norwegian folk tales trolls live inside mountains and under mounds. They are strong, old and easily fooled, often have a tail, and dislike daylight and church bells. Some are as big as a hill, others could be taken for a tree stump. Many Norwegian places are named after them.',
      source: 'https://en.wikipedia.org/wiki/Troll',
    },
    svalbard: {
      name: 'Svalbard',
      when: 'Islands halfway to the North Pole',
      text: 'A group of icy islands far north of the mainland, a little smaller than Ireland. They belong to Norway, but by a treaty from 1920 people from all the countries that signed it may live and work there. Only a few thousand do. Trappers used to spend the winter there alone or in pairs, in small huts, in darkness for months.',
      source: 'https://en.wikipedia.org/wiki/Svalbard',
    },
    munch: {
      name: 'Edvard Munch',
      when: 'Painter, 1863–1944',
      text: 'Munch (say “Moonk”) is Norway’s most famous artist. He did not try to paint how things look, but how they feel: love, jealousy, fear and grief. When he was five his mother died of tuberculosis, and at 13 he lost his sister Sophie to the same illness. The Scream, from 1893, is one of the best known pictures in the world. He left all the art he still owned to the city of Oslo.',
      source: 'https://en.wikipedia.org/wiki/Edvard_Munch',
    },
    ibsen: {
      name: 'Henrik Ibsen',
      when: 'Playwright, 1828–1906',
      text: 'Ibsen is often called the father of modern drama, and is among the most performed playwrights in the world after Shakespeare. He put ordinary homes on stage and showed what was wrong in them. In A Doll’s House (1879) a wife walks out on her husband and children, which caused a scandal across Europe. He wrote many of his plays in Italy and Germany, where he lived for 27 years.',
      source: 'https://en.wikipedia.org/wiki/Henrik_Ibsen',
    },
    grieg: {
      name: 'Edvard Grieg',
      when: 'Composer and pianist, 1843–1907',
      text: 'Grieg took the tunes and rhythms of Norwegian folk music into the concert halls of Europe. You have probably heard Morning Mood and In the Hall of the Mountain King, even if you do not know the names. He was born in Bergen, and wrote both for Ibsen’s play Peer Gynt.',
      source: 'https://en.wikipedia.org/wiki/Edvard_Grieg',
    },
    vigeland: {
      name: 'Gustav Vigeland',
      when: 'Sculptor, 1869–1943',
      text: 'Vigeland made an unusual deal with Oslo in 1921: the city gave him a studio and a home, and got nearly everything he made for the rest of his life. He spent 20 years filling a park with people in bronze and granite, from babies to the very old. He also designed the Nobel Peace Prize medal.',
      source: 'https://en.wikipedia.org/wiki/Gustav_Vigeland',
    },
    bjornson: {
      name: 'Bjørnstjerne Bjørnson',
      when: 'Writer, 1832–1910',
      text: 'Poet, playwright, newspaper man and tireless debater. He won the Nobel Prize in Literature in 1903, the first Norwegian to do so, and wrote the words of the national anthem, “Ja, vi elsker”.',
      source: 'https://en.wikipedia.org/wiki/Bj%C3%B8rnstjerne_Bj%C3%B8rnson',
    },
    sami: {
      name: 'The Sámi',
      when: 'Indigenous people of the north',
      text: 'The Sámi have lived in the north of Norway, Sweden, Finland and Russia since long before those borders existed. They have their own languages, their own flag and a singing tradition called joik. For about a century the Norwegian state tried to make them give up their language and culture. Since 1989 they have had their own elected parliament. Only around one in ten works with reindeer.',
      source: 'https://en.wikipedia.org/wiki/S%C3%A1mi_people',
    },
    brunost: {
      name: 'Brown cheese',
      when: 'Brunost, eaten daily',
      text: 'Whey, milk and cream are boiled for hours until the milk sugar turns to caramel. The result is brown, sweet and a little like fudge, and it is sliced thinly on bread or waffles. The modern kind is credited to Anne Hov, a milkmaid who in 1863 had the idea of adding cream.',
      source: 'https://en.wikipedia.org/wiki/Brunost',
    },
    hansa: {
      name: 'The Hanseatic League',
      when: 'Trading network, 1200s–1600s',
      text: 'A league of merchants from northern German cities such as Lübeck, who controlled much of the trade around the Baltic and the North Sea. In Bergen they had one of their four big offices abroad, together with London, Bruges and Novgorod. They sold grain to the Norwegians and bought dried fish.',
      source: 'https://en.wikipedia.org/wiki/Hanseatic_League',
    },
    olav: {
      name: 'Saint Olav',
      when: 'Viking king, about 995–1030',
      text: 'Olav Haraldsson fought to make Norway Christian and to rule all of it, and was driven out. He came back and fell in the battle of Stiklestad in 1030. A year later he was declared a saint, and became far more powerful dead than alive: pilgrims came from all over Northern Europe to his grave in Trondheim.',
      source: 'https://en.wikipedia.org/wiki/Olaf_II_of_Norway',
    },
    union: {
      name: 'Denmark, Sweden, Norway',
      when: 'Why Norway is so young and so old',
      text: 'Norway was a kingdom in Viking times, but for more than 400 years it was ruled from Copenhagen together with Denmark. In 1814 Norwegians wrote their own constitution, yet had to accept a union with Sweden. Full independence came in 1905, without a war. That is why the constitution day, 17 May, is such a big party.',
      source: 'https://en.wikipedia.org/wiki/History_of_Norway',
    },
    war: {
      name: 'Norway under occupation',
      when: '1940–1945',
      text: 'Nazi Germany attacked neutral Norway on 9 April 1940. The king and the government escaped to London and led the resistance from there. At home, teachers, sportspeople and churches refused to cooperate, and others took part in sabotage and secret newspapers. Norway was free again on 8 May 1945.',
      source: 'https://en.wikipedia.org/wiki/German_occupation_of_Norway',
    },
    oil: {
      name: 'The oil fund',
      when: 'Savings for a whole country',
      text: 'Oil was found in the North Sea in 1969. Instead of spending all the income, Norway puts it into a fund that buys small parts of thousands of companies around the world. It is now the largest fund of its kind, and politicians may only use a small share each year, so that there is something left for those not yet born.',
      source: 'https://en.wikipedia.org/wiki/Government_Pension_Fund_of_Norway',
    },
    amundsen: {
      name: 'Roald Amundsen',
      when: 'Polar explorer, 1872–1928',
      text: 'He led the first expedition to reach the South Pole, on 14 December 1911, and the first to sail the whole Northwest Passage. He had learned from the Inuit how to dress in skins and travel with dogs. In 1928 he took off from Tromsø to search for a lost airship crew, and was never seen again.',
      source: 'https://en.wikipedia.org/wiki/Roald_Amundsen',
    },
    runes: {
      name: 'Runes',
      when: 'Letters made for carving',
      text: 'The alphabet of the Vikings and their ancestors. The letters are made of straight lines, because they were cut into wood, bone and stone. Many people could write short messages with them, long before ordinary people learned the Latin alphabet you are reading now.',
      source: 'https://en.wikipedia.org/wiki/Runes',
    },
    nobel: {
      name: 'The Nobel Peace Prize',
      when: 'Given in Oslo since 1901',
      text: 'Alfred Nobel, who invented dynamite, was Swedish, and the other Nobel Prizes are given out in Stockholm. But his will said that the Norwegian parliament should choose who gets the one for peace. He never explained why.',
      source: 'https://en.wikipedia.org/wiki/Nobel_Peace_Prize',
    },
    northsea: {
      name: 'The North Sea',
      text: 'The sea between Norway, Denmark, Germany, the Netherlands, Belgium and Britain. It is shallow for a sea, and full of fish, ships and platforms. Oil was found in it in 1969, and Norway has not been the same since.',
      source: 'https://en.wikipedia.org/wiki/North_Sea',
      coords: [57.2, 3.8],
      across: 1100,
      area: true,
    },
    norwegiansea: {
      name: 'The Norwegian Sea',
      text: 'The sea off the middle and north of Norway, from Stad up to the Barents Sea. It is about two kilometres deep on average. A warm current from the Atlantic runs through it, so it never freezes, although most of it lies as far north as Alaska.',
      source: 'https://en.wikipedia.org/wiki/Norwegian_Sea',
      coords: [66.6, 7.6],
      across: 1250,
      area: true,
    },
    barents: {
      name: 'The Barents Sea',
      text: 'The sea north of Norway and Russia, on the edge of the Arctic Ocean. It is shallow, 230 metres on average, and very rich in fish: the cod of Lofoten grow up here. It is named after the Dutch navigator Willem Barentsz.',
      source: 'https://en.wikipedia.org/wiki/Barents_Sea',
      coords: [71.35, 29.5],
      across: 1000,
      area: true,
    },
    skagerrak: {
      name: 'The Skagerrak',
      text: 'The strait between the south coast of Norway and Denmark, 80 to 140 kilometres wide. Until 1784 every ship to or from the Baltic had to come this way, and it is still one of the busiest straits in the world.',
      source: 'https://en.wikipedia.org/wiki/Skagerrak',
      coords: [58, 9],
      across: 620,
      area: true,
    },
    oslofjord: {
      name: 'The Oslofjord',
      text: 'The long inlet that leads up to the capital. Geologists say that it is not a real fjord. The people who live around it, nearly two million, have not taken that to heart. The islands in the middle of it are among the warmest places in Norway in summer.',
      source: 'https://en.wikipedia.org/wiki/Oslofjord',
      coords: [59.3, 10.6],
      across: 260,
      area: true,
    },
    hardangerfjord: {
      name: 'The Hardangerfjord',
      text: 'The second longest fjord in Norway: 180 kilometres from the open sea in to the mountains at Odda. Along the inner arms there are orchards, with glaciers above them.',
      source: 'https://en.wikipedia.org/wiki/Hardangerfjord',
      coords: [60.2, 6.1],
      across: 280,
      area: true,
    },
    sognefjord: {
      name: 'The Sognefjord',
      text: 'The longest and deepest fjord in Norway, and nicknamed the King of the Fjords. It cuts 205 kilometres into the country, from the ocean to the foot of Jotunheimen.',
      source: 'https://en.wikipedia.org/wiki/Sognefjord',
      coords: [61.1, 6.2],
      across: 330,
      area: true,
    },
    trondheimsfjord: {
      name: 'The Trondheimsfjord',
      text: 'The third longest fjord in Norway, 130 kilometres, with Trondheim on its south shore. Most of it is free of ice all year. The land around it is low and green, which is not what most people think of when they hear the word fjord.',
      source: 'https://en.wikipedia.org/wiki/Trondheim_Fjord',
      coords: [63.65, 10.8],
      across: 260,
      area: true,
    },
    arcticcircle: {
      name: 'The Arctic Circle',
      text: 'A line around the globe at about 66.5 degrees north. North of it there is at least one day a year when the sun does not set, and one when it does not rise. It crosses Norway a little south of Bodø. The line does not stand still: it moves north by about 14.5 metres a year.',
      source: 'https://en.wikipedia.org/wiki/Arctic_Circle',
    },
    hardangervidda: {
      name: 'Hardangervidda',
      text: 'A mountain plateau in the middle of southern Norway, about 1,100 metres above the sea: 6,500 square kilometres of heath, lakes and weather. It is the largest of its kind in Europe, and has one of the largest herds of wild reindeer.',
      source: 'https://en.wikipedia.org/wiki/Hardangervidda',
      coords: [60.1, 7.5],
      across: 330,
      area: true,
    },
    gudbrandsdalen: {
      name: 'Gudbrandsdalen',
      text: 'A valley of 230 kilometres, from Lillehammer up towards the mountains in the north-west. The old road between Oslo and Trondheim goes through it. Brown cheese as we know it was invented here, and Peer Gynt is said to have come from here.',
      source: 'https://en.wikipedia.org/wiki/Gudbrandsdalen',
      coords: [61.55, 9.75],
      across: 360,
      area: true,
    },
    stad: {
      name: 'Stad',
      text: 'The peninsula where the coast of Norway turns a corner, and where the North Sea meets the Norwegian Sea. There has been talk of a tunnel for ships through it since the 1870s.',
      source: 'https://en.wikipedia.org/wiki/Stad_(peninsula)',
      coords: [62.128, 5.221],
      across: 300,
    },
    finse: {
      name: 'Finse',
      text: 'A railway station and a handful of houses, 1,222 metres above the sea on the line between Oslo and Bergen. There is no road. Amundsen, Scott and Shackleton all trained here before they went to the South Pole.',
      source: 'https://en.wikipedia.org/wiki/Finse',
      coords: [60.602, 7.504],
      across: 260,
    },
    naeroyfjord: {
      name: 'The Nærøyfjord',
      text: 'One of the narrowest arms of the Sognefjord: 18 kilometres long, and in places only 500 metres from one mountain to the other. Together with the Geirangerfjord it has been a World Heritage Site since 2005.',
      source: 'https://en.wikipedia.org/wiki/N%C3%A6r%C3%B8yfjord',
      coords: [60.944, 6.931],
      across: 220,
    },
    kristiania: {
      name: 'Christiania, or Kristiania',
      when: 'The old name of Oslo',
      text: 'Oslo burned down in 1624. King Christian IV had it built again closer to the fortress, and named it after himself. Later the spelling changed to Kristiania. In 1925 the city took its old name back, so Ibsen, Munch and Nansen all lived in a town that is no longer on the map.',
      source: 'https://en.wikipedia.org/wiki/Oslo',
    },
    christian4: {
      name: 'Christian IV',
      when: 'King of Denmark and Norway, 1577–1648',
      text: 'He was king for nearly 60 years, longer than anybody else in Scandinavia, and could not leave a map alone. He founded Kristiansand and Kongsberg, and moved Oslo and named it after himself. Norway and Denmark had one king in his time, and he lived in Copenhagen.',
      source: 'https://en.wikipedia.org/wiki/Christian_IV_of_Denmark',
    },
    karljohan: {
      name: 'King Karl Johan',
      when: 'King of Sweden and Norway, 1763–1844',
      text: 'He was a French officer called Jean-Baptiste Bernadotte, and a marshal under Napoleon. The Swedes needed an heir to the throne and chose him. In 1814 he made Norway enter a union with Sweden, and from 1818 he was king of both. The main street of Oslo has his name.',
      source: 'https://en.wikipedia.org/wiki/Charles_XIV_John',
    },
    oscar2: {
      name: 'King Oscar II',
      when: 'King of Sweden and Norway, 1829–1907',
      text: 'The last king that the two countries shared. In 1905 Norway left the union, and he lost one of his two thrones. A prince from Denmark, his brother’s grandson, became king of Norway instead.',
      source: 'https://en.wikipedia.org/wiki/Oscar_II',
    },
    olav5: {
      name: 'King Olav V',
      when: 'King of Norway, 1903–1991',
      text: 'The son of Haakon VII, and king from 1957. He won an Olympic gold medal in sailing in 1928. He was plain and friendly, and people called him the People’s King.',
      source: 'https://en.wikipedia.org/wiki/Olav_V',
    },
    harald5: {
      name: 'King Harald V',
      when: 'King of Norway, 1937–2026',
      text: 'The son of Olav V, and king from 1991. He sailed in three Olympic Games. He told his father that he would marry Sonja Haraldsen, who was not a princess, or nobody at all. It took nine years, and they married in 1968. Their son is King Haakon VIII.',
      source: 'https://en.wikipedia.org/wiki/Harald_V',
    },
    sonja: {
      name: 'Queen Sonja',
      when: 'Born 1937',
      text: 'Queen of Norway from 1991 to 2026. She was born Sonja Haraldsen and was not a princess, so it took nine years before she was allowed to marry Crown Prince Harald.',
      source: 'https://en.wikipedia.org/wiki/Queen_Sonja_of_Norway',
    },
    quisling: {
      name: 'Vidkun Quisling',
      when: 'Politician and traitor, 1887–1945',
      text: 'The leader of the Norwegian Nazi party. He led the government that worked for the Germans during the occupation. After the war he was sentenced to death, and shot at Akershus Fortress in October 1945. In several languages “a quisling” is now a word for a traitor.',
      source: 'https://en.wikipedia.org/wiki/Vidkun_Quisling',
    },
    may17: {
      name: '17 May',
      when: 'The national day',
      text: 'Norway got its constitution on 17 May 1814. The day is celebrated with children and not with soldiers: schools march through the streets with flags and brass bands. People wear a bunad if they have one, and eat as much ice cream as they like.',
      source: 'https://en.wikipedia.org/wiki/Constitution_Day_(Norway)',
    },
    storting: {
      name: 'The Storting',
      when: 'Norway’s parliament',
      text: 'The name means “the great assembly”. It was first put together at Eidsvoll in 1814, and has 169 members. They are elected every four years, and meet in a building from 1866 in the middle of Oslo.',
      source: 'https://en.wikipedia.org/wiki/Storting',
    },
    snorri: {
      name: 'Snorri Sturluson',
      when: 'Writer and politician, 1179–1241',
      text: 'An Icelander who wrote Heimskringla, the sagas of the kings of Norway. A great deal of what we know about the Viking kings comes from him. He wrote more than two hundred years after some of them died, so nobody knows how much of it is true. He was killed by men who said that the king of Norway had sent them.',
      source: 'https://en.wikipedia.org/wiki/Snorri_Sturluson',
    },
    kittelsen: {
      name: 'Theodor Kittelsen',
      when: 'Artist, 1857–1914',
      text: 'He drew the trolls and the water spirits of the fairy tales so well that Norwegians have seen them his way ever since: big, mossy, and a little sad. He was born in Kragerø, and lived for some of his best years at Lauvlia, by a lake in Sigdal.',
      source: 'https://en.wikipedia.org/wiki/Theodor_Kittelsen',
    },
    tidemand: {
      name: 'Adolph Tidemand',
      when: 'Painter, 1814–1876',
      text: 'He painted the lives of Norwegian farmers, in their best clothes. His best known picture is Bridal Procession on the Hardangerfjord. He painted the people in it, and his friend Hans Gude the landscape.',
      source: 'https://en.wikipedia.org/wiki/Adolph_Tidemand',
    },
    henie: {
      name: 'Sonja Henie',
      when: 'Figure skater and film star, 1912–1969',
      text: 'She won the Olympic gold in figure skating three times, and the World Championship ten years in a row. Then she went to Hollywood and became one of its best paid stars.',
      source: 'https://en.wikipedia.org/wiki/Sonja_Henie',
    },
    archer: {
      name: 'Colin Archer',
      when: 'Shipbuilder, 1832–1921',
      text: 'He came from a Scottish family in Larvik, and built boats for pilots and for rescuing people at sea. They had to be able to go out when all others went in. He also built Fram, the polar ship of Nansen and Amundsen.',
      source: 'https://en.wikipedia.org/wiki/Colin_Archer',
    },
    snohetta: {
      name: 'Snøhetta, the architects',
      text: 'An office in Oslo that is named after the mountain in Dovrefjell. They drew the opera house in Oslo, the new library of Alexandria in Egypt, and the pavilion of the September 11 museum in New York.',
      source: 'https://en.wikipedia.org/wiki/Sn%C3%B8hetta_(company)',
    },
    nrk: {
      name: 'NRK',
      when: 'The public broadcaster',
      text: 'Norwegian state radio and television, something like the BBC. It has three television channels, thirteen radio channels, and a weakness for showing train journeys from beginning to end.',
      source: 'https://en.wikipedia.org/wiki/NRK',
    },
    worldheritage: {
      name: 'World Heritage',
      when: 'UNESCO’s list',
      text: 'A list, kept by the United Nations, of places that matter to everybody and not only to those who live there. More than 1,200 places in the world are on it. A country has to promise to look after them.',
      source: 'https://en.wikipedia.org/wiki/World_Heritage_Site',
    },
    kvikklunsj: {
      name: 'Kvikk Lunsj',
      when: '“Quick lunch”, since 1937',
      text: 'Four wafers covered in milk chocolate. To Norwegians it is not quite sweets. It is something you take along on a walk or a ski trip, above all at Easter, together with an orange.',
      source: 'https://en.wikipedia.org/wiki/Kvikk_Lunsj',
    },
    nwpassage: {
      name: 'The Northwest Passage',
      text: 'The way by sea from the Atlantic to the Pacific, north of America and between the icy islands of Canada. People looked for it for centuries, and many died there. Roald Amundsen was the first to sail all of it with one ship, from 1903 to 1906.',
      source: 'https://en.wikipedia.org/wiki/Northwest_Passage',
    },
    hurtigruten: {
      name: 'Hurtigruten, the Coastal Express',
      when: 'Since 1893',
      text: 'The ships that go between Bergen and Kirkenes every day of the year, with people and goods, and stop at 34 places on the way. Before they came, the post from central Norway to Hammerfest could take three weeks in summer and five months in winter. Afterwards it took seven days.',
      source: 'https://en.wikipedia.org/wiki/Hurtigruten',
    },
    moe: {
      name: 'The fairy-tale collectors',
      when: 'Asbjørnsen and Moe',
      text: 'Jørgen Moe, a farmer’s son from Hole by Tyrifjorden, and Peter Christen Asbjørnsen from Oslo met while they studied for an exam. They went around the country and wrote down the stories people told by the fire, and printed them from 1841 on. Moe became a priest in Krødsherad in Buskerud, then in Drammen, and ended as a bishop. The trolls did not seem to hurt his career.',
      source: 'https://no.wikipedia.org/wiki/Jørgen_Moe',
    },
    glomma: {
      name: 'The Glomma',
      when: 'Norway’s longest river, over 600 km',
      text: 'It begins in the mountains near Røros and runs south through half the country before it meets the sea at Fredrikstad. For centuries it was a conveyor belt: farmers inland felled trees in winter, and in spring the logs floated down to the sawmills by the coast. The timber was shipped all over Europe, and Fredrikstad was nicknamed the plank town.',
      source: 'https://en.wikipedia.org/wiki/Glomma',
      coords: [60.88, 11.56],
      across: 560,
      area: true,
    },
    eidsvoll: {
      name: 'The men at Eidsvoll',
      when: 'April and May 1814',
      text: 'For six weeks 112 men lived and argued in a manor house at Eidsvoll, north of Oslo: officials, officers, farmers, merchants and a few sailors. They wrote a constitution that gave power to an elected parliament, and signed it on 17 May. That day is now the national day, with children’s parades and a great deal of ice cream.',
      source: 'https://eidsvoll1814.no/en/the-story-of-1814-in-123',
      coords: [60.35, 11.25],
      across: 180,
    },
    hamsun: {
      name: 'Knut Hamsun',
      when: 'Writer, 1859–1952',
      text: 'He grew up poor on Hamarøy, north of Bodø, and wrote Hunger, Pan and Growth of the Soil. He received the Nobel Prize in 1920. In 1943 he gave the medal to Joseph Goebbels, Hitler’s minister of propaganda, and in May 1945 he wrote an admiring obituary of Hitler. After the war a court fined him so heavily that he was nearly ruined. He is among the greatest writers in Norway, and among the greatest disappointments.',
      source: 'https://en.wikipedia.org/wiki/Knut_Hamsun',
    },
    haakon: {
      name: 'King Haakon VII',
      when: 'King of Norway, 1905–1957',
      text: 'A Danish prince who was asked to be king when Norway left the union with Sweden in 1905. He said yes only after the people had voted. In April 1940 the Germans demanded that he appoint their man as head of government. He told his ministers that he would rather step down, and they stood by him. From London he became the voice of a free Norway, and his H7 was painted on walls at night.',
      source: 'https://en.wikipedia.org/wiki/Haakon_VII',
    },
    peergynt: {
      name: 'Peer Gynt',
      when: 'Hero, more or less, of a play from 1867',
      text: 'Peer is a farmer’s son who would rather tell stories than mend the fence. He runs off with a bride, meets trolls, gets rich and poor again, and comes home old, wondering who he really was. Ibsen wrote the play in Italy, and made fun of his countrymen in it. They made Peer a national hero. Every August the play is performed outdoors by a lake in Gudbrandsdalen, where he is said to come from.',
      source: 'https://en.wikipedia.org/wiki/Peer_Gynt',
    },
    dnt: {
      name: 'DNT',
      when: 'The Norwegian Trekking Association, since 1868',
      text: 'A club that makes it easy for ordinary people to walk in the mountains. It began with a few cabins in Jotunheimen, and is now the largest outdoor organisation in Norway. Volunteers build bridges, paint the red T on stones and mend the roofs. In the staffed lodges there is an old rule: anyone who arrives gets a place to sleep, if only a mattress on the floor.',
      source: 'https://en.wikipedia.org/wiki/Norwegian_Trekking_Association',
    },
    stockfish: {
      name: 'Stockfish',
      when: 'Dried cod, eaten since Viking times',
      text: 'Cod hung on wooden racks in the cold sea wind of northern Norway until it is as hard as a plank. No salt, no smoke, only weather. It keeps for years, so it could feed sailors and be sold far away, long before anybody had a fridge. You soak it in water for days before cooking. Italy and Nigeria are still very fond of it.',
      source: 'https://en.wikipedia.org/wiki/Stockfish',
    },
    klippfisk: {
      name: 'Klippfisk',
      when: 'Say “klip-fisk”',
      text: 'Cod that is split open, salted, and dried until it is flat and stiff as a board. The name means “cliff fish”, because it used to lie on bare rocks by the sea to dry. It keeps for a very long time without a fridge, which made it perfect for ships and for hot countries. Before you cook it, it has to lie in water for a day or two.',
      source: 'https://lokalhistoriewiki.no/wiki/Klippfisk',
    },
    tirpitz: {
      name: 'Tirpitz',
      when: 'German battleship, 1939–1944',
      text: 'A quarter of a kilometre long, and one of the two largest battleships Germany ever built. During the war she was hidden in fjords in northern Norway, where she threatened the ships that carried supplies to the Soviet Union. Britain attacked her again and again, with midget submarines and aircraft, for more than two years.',
      source: 'https://en.wikipedia.org/wiki/German_battleship_Tirpitz',
    },
  },
})
