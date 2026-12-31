import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Norway',
  kind: 'country',
  within: 'europe',
  code: 'NO',
  tagline: 'Long, steep and mostly outdoors. Pick a county, or poke at the scenery.',
  coords: [64.5, 14],
  secrets: {
    ship: {
      name: 'The coastal express',
      icon: '🚢',
      difficulty: 'easy',
      clue: 'Somebody has been sailing up and down this coast since 1893.',
      fact: 'The coastal route, today between Bergen and Kirkenes, has carried post, fish and people since 1893. In 2011 Norwegian TV showed the whole voyage live, for 134 hours.',
      more: `The coast is long, broken and stormy, and in the 1800s a letter from the south could take weeks to reach the north. The captain Richard With offered to sail to a timetable all year round, also through the dark winter, and made the first trip in 1893, from Trondheim to Hammerfest.

The ships are known as Hurtigruten, “the fast route”. They still call at 34 ports, some of them in the middle of the night, with cargo, locals and tourists on board together.`,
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
      fact: 'Every winter cod swim to the Lofoten islands to spawn, and are hung on wooden racks until the wind has dried them hard. This is stockfish, and it has been sold abroad for around a thousand years.',
      more: `No salt is used, only cold, dry air. The fish loses most of its water and keeps for years, which made it perfect food for long sea voyages. Vikings ate it, and in the Middle Ages it was Norway’s most important export, shipped south through Bergen by the [Hanseatic merchants](hansa).

Italy is still a big customer. The dried heads go to Nigeria, where they are used in soups.`,
      source: 'https://en.wikipedia.org/wiki/Stockfish',
    },
    slowtv: {
      name: 'Seven hours of train',
      icon: '📺',
      difficulty: 'medium',
      clue: 'The most watched train window in the country crosses the mountains between Oslo and Bergen.',
      fact: 'In 2009 the public broadcaster NRK showed a seven-hour train ride from Bergen to Oslo, in full. More than a million Norwegians tuned in at some point, and “slow TV” was born.',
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
      more: `The stories were told by firesides for centuries. In the 1840s Peter Christen Asbjørnsen and Jørgen Moe travelled around and wrote them down, much like the Brothers Grimm in Germany. Artists such as Theodor Kittelsen later gave the trolls their look: mossy, long-nosed, and easy to mistake for a hillside.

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
      fact: 'The sea off the Stad headland is so rough that sailors avoided it by hauling their boats over the land behind, on rolling logs. The low pass they used is still called Dragseidet, from the word for dragging.',
      more: `Stad is where the North Sea meets the Norwegian Sea, and nothing out there breaks the wind. Viking ships were light for their size and had a shallow keel, so a crew could drag one over a low neck of land. People did it in other places along the coast too.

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
      fact: 'Troll A stands in the North Sea and brings up gas. At 472 metres from foot to top it is the tallest structure ever moved. In 2006 the singer Katie Melua gave a concert inside one of its legs, 303 metres below the sea.',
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
      fact: 'The national song was sung in public for the first time in the Eidsvoll building, on 17 May 1864. The Storting made it official only in 2019. Until then everybody had just agreed.',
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
  },
})
