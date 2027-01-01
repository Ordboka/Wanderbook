import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Mjøsa',
  kind: 'area',
  also: ['Lillehammer', 'Hamar', 'Gjøvik'],
  tagline: 'Norway’s largest lake, and the three towns that share it: Lillehammer, Hamar and Gjøvik. In 1994 they invited the whole world to come and play in the snow.',
  coords: [61.12, 10.47],
  was: ['norway/lillehammer', 'norway/innlandet/lillehammer'],
  secrets: {
    toytown: {
      name: 'A room for one',
      icon: '🏨',
      difficulty: 'easy',
      clue: 'North of the town there is a second main street. The hotel has a room free, if you breathe in.',
      fact: 'Lilleputthammer is a park for children, and a copy of Lillehammer’s main street at a quarter of the size. It has 44 shops, two hotels, two bakeries, a cinema and a police station. Grown-ups may visit. Standing up is another matter.',
      more: `“Lilleputt” is Norwegian for a very small person. The word comes from Lilliput, the land of tiny people in Gulliver’s Travels. Kjell and Hjørdis Madsen made the little town, and in 1983 a former prime minister came to open it. The street looks the way it did when your great-grandparents went shopping.

The real one is called Storgata, “the big street”, like the main street in very many Norwegian towns. You will find it down in the middle of Lillehammer, in full size. TV viewers may know it from [Lilyhammer](lilyhammer).`,
      source: 'https://lilleputthammer.no/om-lilleputthammer',
    },
    baby: {
      name: 'Special delivery',
      icon: '👶',
      difficulty: 'medium',
      clue: 'Two men are crossing the mountain in bad weather. One of them is carrying something that cries.',
      fact: 'In the winter of 1206 two men skied over these mountains with a small child, hiding him from enemies who wanted the throne. The child, Håkon, grew up to be one of Norway’s greatest kings. The men were [Birkebeiners](birkebeiner).',
      more: `The skiers were Torstein Skevla and Skjervald Skrukka, said to be the best of their group. They left Lillehammer and crossed the mountains to the next valley. Håkon was one or two years old.

He became king in 1217, ruled until 1263 and ended a century of civil war. The great stone hall he built still stands in Bergen.

Since 1932 people have raced the route, 54 kilometres from Rena to Lillehammer. Every skier carries a backpack in memory of the child: 5.5 kilos at first, then 3.5 for many years. In 2026 the rule was changed to 2. Kings are getting lighter, or skiers more honest.`,
      source: 'https://birken.no/en/about-birken/the-birkebeiner-history',
    },
    serpent: {
      name: 'He says he hit it',
      icon: '🐉',
      difficulty: 'medium',
      clue: 'Those rocks in the lake were a little further left a moment ago.',
      fact: 'A sea serpent is said to live in Mjøsa, Norway’s largest lake. A chronicle from the 1500s says that one of the bishop’s men in Hamar shot it dead with an arrow. People went on seeing it, so perhaps he only thought so.',
      more: `Storytellers describe it as long and grey, or many-coloured, with a head and eyes like a horse. It comes up only in calm weather, and was seen as a warning that great changes were on the way. In those years it had a point: soon afterwards the last Catholic bishop of Hamar was taken prisoner.

Mjøsa is about 117 kilometres long and around 450 metres deep. The Eiffel Tower would vanish in it. There is room for a serpent that likes to be left alone.`,
      source: 'https://en.wikipedia.org/wiki/Hamar_Chronicle',
    },
    dentist: {
      name: 'This will not hurt',
      icon: '🦷',
      difficulty: 'medium',
      clue: 'The gentleman in the white coat has tied a string to somebody’s house.',
      fact: 'Anders Sandvig came here as a dentist in 1885. As the only one in the valley he travelled from farm to farm, and saw fine old houses about to be torn down. So he began to collect those too. The first was from 1764.',
      more: `He was 23 and ill with tuberculosis when he came, and hoped that the mountain air would help. It did: he lived to be 87.

On his rounds he found carved cupboards, painted chests and tools that nobody wanted any more. Then he found whole buildings. They were taken apart log by log, carried down the valley and put up again near his own home. In the end the garden was full, and the town took over the collection. It is now the museum Maihaugen, with about 200 buildings.

He did not give up on teeth. He is also remembered for a press that made dentures out of aluminium.`,
      source: 'https://en.wikipedia.org/wiki/Anders_Sandvig',
    },
    pepperpot: {
      name: 'Smaller than expected',
      icon: '🥄',
      difficulty: 'medium',
      clue: 'By a red cottage above the lake an old lady is out with her spoon. The cat knows what usually happens next.',
      fact: 'Mrs Pepperpot is an old lady who suddenly shrinks to the size of a pepper pot, always at a bad moment. While she is small she can talk to animals, and she gets things done. The writer [Alf Prøysen](proysen) grew up on a small farm near here.',
      more: `In Norwegian she is called Teskjekjerringa, “the teaspoon lady”. Nobody ever explains why she shrinks, and she wastes no time wondering about it. She bargains with mice, gives orders to dogs, and is back to full size in time to make dinner.

The first book came out in Sweden in 1956, and in Norway the year after. In the 1980s she became a cartoon in Japan, where she is known as Spoon Oba-san, “Auntie Spoon”.

Prøysen’s childhood home is at Rudshøgda, between Lillehammer and Hamar. There is a museum beside it.`,
      source: 'https://en.wikipedia.org/wiki/Mrs._Pepperpot',
    },
    undset: {
      name: 'Somebody is writing late',
      icon: '📖',
      difficulty: 'hidden',
      clue: 'After dark there is light in a window at Bjerkebæk, the big timber house at the northern end of the town. Who is she writing about?',
      fact: 'This was the home of the writer [Sigrid Undset](undset). Here she wrote Kristin Lavransdatter, about a headstrong woman in the 1300s who marries the wrong man, for love. In 1928 it brought her the Nobel Prize. She gave the money away.',
      more: `Undset moved here in 1919 with her children, when her marriage was breaking down. The house is made of old farm buildings, and its name is Bjerkebæk, “birch brook”.

Kristin is the main character of three thick novels. She is promised to a sensible neighbour, but falls for Erlend, a charming knight with bad judgement. She gets him, and seven sons, and a lifetime to think it over. The books are so exact about the Middle Ages that you can almost smell the stable.

The Nobel Prize was 156,000 kroner, a fortune. All of it went to good causes, among them families with disabled children. In the winter war of 1939 she gave the gold medal too, to help Finland.`,
      source: 'https://eng.bjerkebek.no/sigrid-undset/the-nobel-laureate',
    },
    medal: {
      name: 'Heavy winner',
      icon: '🥇',
      difficulty: 'hidden',
      clue: 'Below the mountain a stonecutter is knocking on a boulder. There is something round inside.',
      fact: 'The medals of the 1994 Winter Olympics had stone in them. The designer, Ingjerd Hanevold, used a Norwegian rock called sparagmite, and let the gold, silver or bronze cover only a part of it.',
      more: `Sparagmite is a kind of sandstone, about 600 million years old, and there is plenty of it around here. Hanevold wanted something that said “Norway” at first glance, and few things say it like a piece of rock.

Norway won ten golds at home, and one very famous silver. In the men’s ski relay more than 100,000 people came to see Norway beat Italy. After 40 kilometres the last two men came onto the final straight side by side, and the Italian Silvio Fauner won by 0.4 seconds. Older Norwegians can still tell you where they were standing.`,
      source: 'https://en.wikipedia.org/wiki/Olympic_medal',
    },
    stolpe: {
      name: 'One more, then home',
      icon: '📱',
      difficulty: 'medium',
      clue: 'A train has stopped in Gjøvik. Somebody is getting off, and it is not to go shopping.',
      fact: 'Stolpejakt means “post hunt”. Posts are put up around a town, and you scan each one you find with your phone. As Norwegians know it, it grew out of Gjøvik in 2013. Now people travel all over the country to collect more of them.',
      more: `The local orienteering club wanted to get people out for a walk. More than 1,200 joined in the first season. The idea had cousins in Sweden, but from Gjøvik it spread fast: by 2022 there were about 16,000 posts in more than 150 municipalities, and they were visited 16 million times that year.

The posts are out from spring to autumn. Some are beside the bakery, and some are on top of a hill. There is no prize to speak of, and nobody is timing you. You get a number, and the number can always be one higher.

That is why some people plan their whole summer holiday around it. They arrive in a town they have never seen, collect every post, and leave knowing it better than many who live there.`,
      source: 'https://www.nab.no/tusenvis-deltar-na-er-det-i-gang-igjen-har-blitt-kjempepopulart/s/5-143-646340',
    },
    hook: {
      name: 'Nothing to see here',
      icon: '🪝',
      difficulty: 'hidden',
      clue: 'At a brick factory in Gjøvik a man keeps one hand on the curtain. What is it that goes click, click, click?',
      fact: 'In 1877 Mathias Topp built a machine for the Mustad factory in Gjøvik. Wire went in, and finished fish hooks came out. Mustad did not take a patent, because then everybody could read how it worked. They just kept the door shut.',
      more: `Until then a fish hook was made by hand: cut, bent, sharpened, one at a time. Topp’s machine did all of it by itself. Workers who had no business near it were kept away, and those who did had to promise to keep quiet.

It worked. In a few years this inland town, a long way from the sea, was selling more fish hooks than anybody else in the world.

Mustad made other things too, such as nails for horseshoes. But if you have ever been fishing, there is a fair chance that the sharp end came from Mustad.`,
      source: 'https://en.wikipedia.org/wiki/O._Mustad_%26_Son',
    },
    aria: {
      name: 'The voice that filled the till',
      icon: '🎶',
      difficulty: 'medium',
      clue: 'Outside a pale house in Hamar a lady is warming up. She is going to need a bigger street.',
      fact: 'The opera singer Kirsten Flagstad was born in Hamar in 1895. In 1935 she sang at the Metropolitan Opera in New York, almost unknown there, and was a sensation. The opera house was short of money, and it is often said that she saved it.',
      more: `She was 39, and had sung in Scandinavia for more than 20 years. New York had hardly heard of her. Her first performance was sent out on the radio, and by the evening she was famous.

After that the house was full when she sang. She was Isolde, in Wagner’s Tristan and Isolde, 70 times in six years. In the intervals she spoke on the radio and asked listeners for help, and the dollars came in by the thousand. The director said that he had given the Met two great gifts: Caruso and Flagstad.

The house where she was born is now a museum about her. It belonged to her grandparents, and she never really lived in the town. She called it her home town all the same, and it has her costumes.`,
      source: 'https://en.wikipedia.org/wiki/Kirsten_Flagstad',
    },
  },
  sights: {
    flame: {
      name: 'The ski jumps',
      icon: '🔥',
      fact: 'In 1994 the Olympic flame came down this hill in the hand of a ski jumper. The man chosen for it was hurt in practice just before the opening. His stand-in, Stein Gruben, held the torch in one hand, jumped and landed on his feet.',
      more: `The jumper everybody expected was Ole Gunnar Fidjestøl, a former world champion. Gruben got the job at the last moment, in front of a full arena and TV viewers all over the world. You normally use both arms to keep your balance in the air.

Crown Prince Haakon, then 20 years old, lit the big flame. His father and grandfather had both been Olympic sailors, so it stayed in the family.

The stairs beside the ski jump are open to anybody. There are more than 900 steps. In summer there is also a chairlift, for people with good excuses.`,
      source: 'https://en.wikipedia.org/wiki/1994_Winter_Olympics_opening_ceremony',
    },
    troll: {
      name: 'The Hunderfossen troll',
      icon: '🧌',
      fact: 'The troll at Hunderfossen, a fairy-tale park north of Lillehammer, is as tall as a house, sitting down. For years it quarrelled with a troll in the far north about who was the biggest. In 2007 Hunderfossen gave in: the other one was 18 metres.',
      more: `The rival stood on the island of Senja, and had been in the Guinness book since 1997. It burned to the ground in 2019. An old fan heater got the blame. The troll at Hunderfossen has been polite about it.

He is hollow, and does not seem to mind. Inside is a hall with scenes from the old fairy tales, with [trolls](trolls) and all, in the style of the film-maker Ivo Caprino. His puppet films are part of a Norwegian childhood. There is also a restaurant in there. It is rare to have dinner in a troll. It is usually the other way round.`,
      source: 'https://en.wikipedia.org/wiki/Senja_Troll',
    },
    skibladner: {
      name: 'Skibladner',
      icon: '🚢',
      fact: 'The oldest paddle steamer in the world that still runs to a timetable. She has crossed the lake since 1856. She has also sunk twice, in 1937 and 1967, both times while laid up for the winter. Each time people gave money to raise her.',
      more: `Skibladner was built in Sweden, brought here in parts and put together beside the lake. For generations she carried people, post and goods between the towns. In summer she still sails, and people call her “the white swan of Mjøsa”.

The name is borrowed from Skíðblaðnir, the ship of the Norse god Frey. It always had the wind behind it, and could be folded up like a cloth and put in a pocket. That would have solved the parking problem in winter.`,
      source: 'https://en.wikipedia.org/wiki/Skibladner',
      at: [6.3, 5.9, 1.3],
      size: [2.7, 1.1],
    },
    vikingship: {
      name: 'The Viking Ship',
      icon: '⛸️',
      fact: 'The Olympic ice hall in Hamar looks like a Viking ship turned upside down. In 1994 the skater Johann Olav Koss won three golds here, with three world records. He gave the bonus from the first to children in the war in Sarajevo.',
      more: `Sarajevo in Bosnia had hosted the Winter Olympics only ten years before. In 1994 the city was under siege, and its Olympic stadium was partly a graveyard. After his first gold Koss told the press that the money, about 30,000 dollars, would go to Olympic Aid, and asked others to do the same.

He did not stop there. He retired from skating the same year, trained as a doctor, and founded the organisation Right To Play, which uses sport and games to help children who live with war and poverty.

The roof is carried by wooden beams that stretch almost 100 metres without a pillar.`,
      source: 'https://www.olympedia.org/athletes/88548',
      at: [20.4, -6.4, 1.2],
      size: [3.0, 1.5],
    },
    hamardom: {
      name: 'The cathedral under glass',
      icon: '⛪',
      fact: 'Hamar had a stone cathedral from the 1150s until 1567, when a Swedish army burned the town. A few arches were left standing in the rain. Since 1998 a huge tent of glass has kept them dry.',
      more: `Rain and frost were slowly killing the ruin: water got into the stone, froze and split it. In 1987 there was a competition for how to save it. The architects Kjell Lund and Nils Slaatto won with a house of glass and steel, which covers the arches without touching them.

People get married in there, and there are concerts and services. The town never got its old greatness back, though. After the fire Hamar was not a town again for almost 300 years.`,
      source: 'https://en.wikipedia.org/wiki/Cathedral_Ruins_in_Hamar',
      at: [14.9, -5.0, 1.2],
      size: [1.7, 1.3],
    },
    maihaugen: {
      name: 'Maihaugen',
      icon: '🏚️',
      fact: 'An open-air museum with about 200 old buildings, moved here from the valley. The [stave church](stavechurch) from Garmo was taken down around 1880 and sold in pieces. A penniless junk dealer spent 35 years tracking them down, so that it could be put together again.',
      more: `The church was some 700 years old when the village got a new one and no longer needed it. The dealer, known as Skrap-Tron, could afford only four of its logs at the auction. The rest was spread around the parish, and he bought it back bit by bit. The museum had no money to pay him, and he died poor in 1916. In 1921 the church stood here at last. Most of the furniture is from other churches.

The museum did not stop at old farms. It also has a street of town houses, and family homes from nearly every decade of the 1900s, so that visitors can point at a lamp and shout: we had that one.`,
      source: 'https://eng.maihaugen.no/about-maihaugen/the-history-of-maihaugen',
      at: [-5.9, -2.0, 3.0],
      size: [1.5, 1.3],
    },
    bobtrack: {
      name: 'The bobsleigh track',
      icon: '🚕',
      fact: 'The only bobsleigh track with artificial ice in the Nordic countries, 1,710 metres long. You need not be an Olympian: in the “taxibob” a trained driver takes two passengers down at up to 120 kilometres an hour.',
      more: `The track was built for the 1994 Olympics at Hunderfossen, 15 kilometres north of the town. In the bends you are pressed into the seat with up to five times your own weight.

It is quick for a taxi, but it goes to only one address. When the ice is gone, the sledges get wheels.`,
      source: 'https://www.olympiaparken.no/en/aktiviteter/taxibob',
      at: [-18.9, 7.6, 2.3],
      size: [3.4, 2.3],
    },
    mjostarnet: {
      name: 'Mjøstårnet',
      icon: '🪵',
      fact: 'When it was finished in 2019, this was the tallest wooden building in the world: 18 storeys and 85.4 metres. Wood is light, and a light tower moves in the wind. So the floors at the top are concrete, for the comfort of those who sleep there.',
      more: `The name means “the tower of lake Mjøsa”. It stands in Brumunddal, between Lillehammer and Hamar, in the middle of forest country. The posts and beams are glued together from many layers of wood. Inside there are flats, offices, a restaurant and a hotel.

The record lasted three years. In 2022 a tower in Milwaukee in the USA was finished, 1.2 metres taller. That one has more concrete in it, as people in Brumunddal may point out.`,
      source: 'https://en.wikipedia.org/wiki/Mj%C3%B8st%C3%A5rnet',
      at: [7.9, -5.7, 3.0],
      size: [1.0, 0.8],
    },
    fjellhallen: {
      name: 'The ice rink inside a mountain',
      icon: '🏒',
      fact: 'In Gjøvik they needed an ice rink for the 1994 Olympics, and built it inside a mountain. 29,000 lorry loads of rock came out. Left behind was a hall 61 metres wide, where more than 5,000 people could watch ice hockey.',
      more: `It is less mad than it sounds. The hall takes up no space in the town, nobody has to look at it, and in there it is about as cool in July as in January, which saves on the electricity bill.

Sixteen Olympic matches were played with at least 25 metres of rock overhead. There is a swimming pool in the mountain too.

The hall has a second job. In a war it would be a shelter, built to stand up to bombs. It must be one of the few where you can also skate.`,
      source: 'https://en.wikipedia.org/wiki/Gj%C3%B8vik_Olympic_Cavern_Hall',
      at: [13.0, 11.8, 1.9],
      size: [2.0, 1.9],
    },
    railmuseum: {
      name: 'The railway museum',
      icon: '🚂',
      fact: 'In 1896 thirty station masters decided that old trains should not be thrown away. Their museum in Hamar is one of the oldest railway museums in the world. The biggest engine is called Dovregubben, “the giant of Dovre”.',
      more: `Dovregubben is the mountain king, the old [troll](trolls) in the play [Peer Gynt](peergynt). The engines named after him were the largest steam engines on the Norwegian railways, built to pull heavy trains over the Dovre mountains.

He has small company. The museum has the oldest steam engine kept in Norway, from 1861, and a royal carriage from 1870. Even the buildings have been collected: the station from Kløfta was built in 1854, for the very first railway in the country.

The station masters had good timing. Norway’s railways were only 42 years old when they started to save the old things.`,
      source: 'https://snl.no/Norsk_jernbanemuseum',
    },
    glassworks: {
      name: 'Gjøvik glassworks',
      icon: '🏺',
      fact: 'From 1807 to 1843 glass was blown in Gjøvik. It is best known for its deep blue. It was built on farmland by the lake, and the town of Gjøvik grew up around it.',
      more: `Caspar Kauffeldt started it. Around 1814 about 150 people lived from the work here. They made bottles and window panes too, but it is the blue pieces that people remember: jugs, bowls and tall jars with a lid.

Such a jar was for potpourri, dried flowers that made a room smell better. In a time with few baths it had a job to do.

The glassworks closed after 36 years. The people stayed, and in 1861 Gjøvik became a town of its own. Old blue glass from Gjøvik is now in museums, and in cupboards that children are not allowed to open.`,
      source: 'https://lokalhistoriewiki.no/wiki/Gj%C3%B8vigs_Glasv%C3%A6rk',
    },
    helgoya: {
      name: 'Helgøya',
      icon: '🐄',
      fact: 'Helgøya, “the holy island”, is the largest island in a Norwegian lake: about 18 square kilometres, with some 30 farms. For most of its history you needed a boat to get here, or strong ice. The bridge came in 1957.',
      more: `The soil here is some of the best in Norway, and the farms are large. The best known is Hovinsholm, an old manor by the water. Until 1612 it had its own church.

Before the bridge, everything had to go over the water: post, milk, brides and cows. In a cold winter the lake froze and the road was free. The hard weeks were those in between, when the ice was too thin to walk on and too thick to row through.

The cows no longer have to think about it.`,
      source: 'https://en.wikipedia.org/wiki/Helg%C3%B8ya,_Innlandet',
    },
    toten: {
      name: 'The potatoes of Toten',
      icon: '🥔',
      fact: 'Under the snow at Toten there is very good soil, and it is full of potatoes in summer. The municipality of Østre Toten is so proud of them that its coat of arms is a potato plant, with the potatoes showing.',
      more: `Other places in Norway have lions, axes and crowns on their shields. Østre Toten chose the potato in 1987. It is one of the places in the country that grow the most of them, and onions too.

There is a crisps factory in the village of Skreia, so some of the potatoes never travel far. They leave in bags.

Potatoes came to Norway in the 1700s, and people did not trust them at first. Priests spoke up for them from the pulpit. Today many Norwegians feel that a dinner without potatoes is not quite finished.`,
      source: 'https://en.wikipedia.org/wiki/%C3%98stre_Toten',
    },
  },
  topics: {
    proysen: {
      name: 'Alf Prøysen',
      when: 'Writer and singer, 1914–1970',
      text: 'The youngest of four children on a tiny farm at Rudshøgda. He wrote and sang about farm hands, maids and shy people at dances, in the dialect they really spoke. Norwegians still sing his Christmas song about the mice. Children in many countries know him for Mrs Pepperpot.',
      source: 'https://en.wikipedia.org/wiki/Alf_Pr%C3%B8ysen',
    },
    birkebeiner: {
      name: 'The Birkebeiners',
      when: 'Rebels on skis, from 1174',
      text: 'One side in Norway’s long civil wars. The name means “birch legs” and began as an insult: their rivals said they were so poor that they wrapped birch bark around their legs instead of wearing proper shoes. They liked the name and kept it. Under King Sverre they won the crown. A Birkebeiner on skis has been on the coat of arms of Lillehammer since 1898.',
      source: 'https://en.wikipedia.org/wiki/Birkebeiner',
    },
    undset: {
      name: 'Sigrid Undset',
      when: 'Writer, 1882–1949',
      text: 'She worked in an office from the age of 16 and wrote at night. Her first book opened with a woman confessing that she had been unfaithful, and people were shocked. Then she turned to the Middle Ages, and won the Nobel Prize in Literature in 1928. She spoke out early against the Nazis, had to flee when Germany invaded Norway in 1940, and worked for her country from New York until the war was over.',
      source: 'https://www.nobelprize.org/prizes/literature/1928/undset/biographical/?related=1',
    },
    lilyhammer: {
      name: 'Lilyhammer',
      when: 'TV series, 2012–2014',
      text: 'A New York gangster must hide from his old friends. He remembers seeing the Olympics on TV, and picks Lillehammer: fresh air, white snow, nobody will look there. Steven Van Zandt, the guitarist in Bruce Springsteen’s band, plays him. The hardest opponent turns out to be Norwegian bureaucracy. It was the first series Netflix sent out as its own.',
      source: 'https://en.wikipedia.org/wiki/Lilyhammer',
    },
  },
})
