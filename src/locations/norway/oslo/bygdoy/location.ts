import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Bygdøy',
  kind: 'area',
  tagline: 'A green peninsula where famous ships have come ashore for good, next door to the King’s cows.',
  coords: [59.904, 10.684],
  pin: [-8.8, 5.9, 0.3],
  secrets: {
    goats: {
      name: 'The lawn on top',
      icon: '🐐',
      difficulty: 'easy',
      clue: 'This house needs a haircut, and someone with horns is on the job.',
      fact: 'Old Norwegian farmhouses often have grass on the roof. The grass is not what keeps the rain out: under it lie sheets of birch bark, which are waterproof. The turf is there to hold the bark down, and it keeps growing.',
      more: `Everything came from the farm itself: logs for the walls, bark from the birches, turf from the ground. The first layer of turf was laid with the grass facing down, to protect the bark. Until the late 1800s this was the most common roof in the Norwegian countryside.

You can see a whole village of them here at Norsk Folkemuseum, the Norwegian Folk Museum. Its founder Hans Aall began in 1894 to collect old houses from all over the country, and then ran the place for 52 years. There are now more than 150 buildings.

Mowing the roof is usually a job for people. We borrowed a goat.`,
      source: 'https://en.wikipedia.org/wiki/Sod_roof',
    },
    cows: {
      name: 'The first day of summer',
      icon: '🐄',
      difficulty: 'easy',
      clue: 'Behind the red barn door, somebody has waited all winter.',
      fact: 'Bygdø Kongsgård is a royal farm with a barn for 60 dairy cows, in the middle of a capital. In May cattle are let out on the grass, with a brass band and a crowd. Even heavy animals jump for joy.',
      more: `The day is called “kuslipp”, cow release, and many Norwegian farms invite people to watch. After months indoors the cows gallop, kick and leap, and then remember that grass can be eaten.

This was once the farm that fed the soldiers in Akershus fortress across the water. Today the Folk Museum runs it. The cows are of the breed Norwegian Red, and give around 350,000 litres of organic milk a year.`,
      source: 'https://bygdokongsgard.no/en/the-farm-animals',
    },
    ferry: {
      name: 'Every twenty minutes',
      icon: '⛴️',
      difficulty: 'medium',
      clue: 'It leaves on time. One passenger does not.',
      fact: 'From spring to autumn a little ferry crosses from Oslo City Hall to the museums in about ten minutes. It goes every twenty minutes, so there is no need to run. People run.',
      more: `Bygdøy was once an island. The land here is still rising after the Ice Age, when kilometres of ice pressed it down, and the narrow water behind it slowly turned into ground. As late as the 1800s a very high tide could still cut it off. People helped by filling in the rest.

The name remembers: “øy” means island, and the old Norse name meant “the inhabited island”.`,
      source: 'https://nyc.no/bygdoy-ferry/',
    },
    ra: {
      name: 'If at first you sink',
      icon: '🌾',
      difficulty: 'medium',
      clue: 'A boat made of reeds. What could go wrong?',
      fact: 'In 1969 [Thor Heyerdahl](heyerdahl) set out from Morocco across the Atlantic in a boat of papyrus reeds. The reeds drank the sea, and he had to give up a week from Barbados. Ten months later he tried again, and got there in 57 days.',
      more: `He wanted to show that people of ancient Egypt could have crossed the ocean. The first boat was called Ra, after the Egyptian sun god. It sailed about 5,000 kilometres before it was too waterlogged to go on. Ra II was shorter and tougher, and was built by four Aymara boat builders from Lake Titicaca, high in the Andes. It is on show here on Bygdøy.

The crew was an experiment too. In the middle of the Cold War an American and a Russian shared the deck with men from Egypt, Mexico, Italy, Japan and Morocco. They also saw lumps of oil in the open sea on 43 of the 57 days, and reported it to the United Nations.`,
      source: 'https://kon-tiki.no/en/heyerdahls-expeditions/ra-1969-ra-ii-1970',
    },
    towel: {
      name: 'The towel dance',
      icon: '🏖️',
      difficulty: 'medium',
      clue: 'Down on the sand, somebody is changing very, very carefully.',
      fact: 'Changing behind a towel, on one leg, is a skill every Norwegian learns as a child. Huk, at the southern tip, has two beaches side by side: one for people in swimsuits, and one where swimsuits are optional. The dance is only needed on the first.',
      source: 'https://en.wikipedia.org/wiki/Huk,_Norway',
    },
    mound: {
      name: 'Two women and a ship',
      icon: '⚱️',
      difficulty: 'medium',
      clue: 'A farmer digs in a grassy hill, and his spade hits wood.',
      fact: 'In the autumn of 834 two women were laid to rest in a ship, on a bed, with everything for a long journey: a wagon, sledges, fine cloth, 15 horses. A farmer found the ship in his field in 1903. Nobody knows who the women were.',
      more: `One was perhaps 70 or 80 years old, and the other around 50. A queen and her servant? Two powerful women? A priestess? The guesses are many. Whoever they were, few people from the Viking Age were given a richer grave.

The mound was built of clay and turf, so tightly packed that no air came in. That is why wood, wool and silk lasted more than a thousand years. Thieves did dig their way in, in the 900s, and took most of the metal. They left their wooden spades behind, and the tree rings in the spades tell us when it happened.

The grave was at Oseberg, a farm about 80 kilometres south of here. What was in it is now on Bygdøy.`,
      source: 'https://en.wikipedia.org/wiki/Oseberg_ship',
    },
    peacock: {
      name: 'Packed for the afterlife',
      icon: '🦚',
      difficulty: 'hidden',
      clue: 'Among the trees by the building site: a very overdressed bird.',
      fact: 'Around the year 900 a Viking chieftain was buried in the Gokstad ship, the second great ship on Bygdøy. With him went twelve horses, dogs, two hunting hawks and a peacock or two. Nobody is sure how a peacock got to Norway.',
      more: `Peacocks come from India. This one may have been a gift between rulers, or something bought far away. Vikings are best known for robbing people, but they also traded, all the way to Constantinople and Baghdad.

The man himself was in his forties, and probably died in battle. The ship was no toy either. In 1893 a full-size copy sailed across the Atlantic to the World’s Fair in Chicago.`,
      source: 'https://scalar.usc.edu/works/the-viking-world/gokstad-ship',
    },
    nisse: {
      name: 'Where is my butter?',
      icon: '🎅',
      difficulty: 'hidden',
      clue: 'A bowl stands on the steps of the old storehouse. Come back after dark to see who owns it.',
      fact: 'Every farm had a [nisse](nisse), a small, strong and touchy fellow who looked after the animals. At Christmas he was owed porridge with butter on top. In one story the butter is hidden at the bottom, and he loses his temper too soon.',
      more: `A milkmaid puts the butter under the porridge as a joke. The nisse sees none, flies into a rage, and strikes the best cow on the farm dead. Then he eats up, and finds the butter at the bottom.

He is so ashamed that he walks to a neighbouring farm, finds a cow that looks exactly the same, and leads her home. What the neighbour said is not part of the story.

Many families still put out a bowl on Christmas Eve. By morning it is empty. Cats have been mentioned.`,
      source: 'https://www.atlasobscura.com/articles/what-is-risengrod',
    },
    logboat: {
      name: 'One oak, one boat',
      icon: '🪵',
      difficulty: 'medium',
      clue: 'By the brick museum on the point lies a log with a hole in it. Somebody once worked hard on that hole.',
      fact: 'The oldest boat ever found in Norway is a single hollowed-out oak, 10 to 12 metres long. The tree was felled around 170 BC. When the Vikings built their famous ships, this one was already about a thousand years old.',
      more: `It turned up in 1993 where the river Rømua runs into a larger one, north-east of Oslo. Mud and water had kept the air out, and that is what saves old wood.

To make a boat like this you need no nails, no planks and no plan. You do need a very large tree, and patience. People went on making such boats for a very long time. The real one is indoors, in the Norwegian Maritime Museum.`,
      source: 'https://snl.no/stokkeb%C3%A5t',
    },
  },
  sights: {
    viking: {
      name: 'The Oseberg ship moves house',
      icon: '🐉',
      fact: 'The finest Viking ship ever found is 1,200 years old and about 21 metres long. On 10 September 2025 it was moved 100 metres into a new museum, at no more than 25 centimetres a minute. It took all day. A snail is faster.',
      more: `The old museum from 1926 was built for 40,000 visitors a year, and got more than half a million. Their footsteps made the floor tremble, and the old boards began to crack. So a new and much larger building has gone up beside the old one, called the Museum of the Viking Age. As of 2026 it is due to open in 2028.

The wood is so fragile that the ship travelled inside a steel frame, hanging from a rail in the ceiling, while sensors measured every tremble.

And the curl in front? It is the neck of a snake, with a tiny head in the middle. The whole stem is carved with animals gripping each other. The ship was then used as a grave: look for a round green mound.`,
      source: 'https://www.sciencenorway.no/viking-age-archaeology-culture/today-the-1200-year-old-oseberg-viking-ship-is-relocated/2550540',
      at: [1.85, 4.5, 1.75],
      size: [3.8, 1.5],
    },
    wessels: {
      name: 'Eight homes in one house',
      icon: '🪟',
      fact: 'This apartment house from 1865 stood in the middle of Oslo. The [Folk Museum](folkmuseum) took it down and built it up again here. Inside are eight homes from eight different years, from 1879 to 2002. You walk through a century on the stairs.',
      more: `In 1879 there is a parlour with heavy curtains. In 1950 a cleaning lady lives in it. In 1965 the engineer has teak furniture, a television and a teenager. In 1982 a student has one room.

The last home belongs to a family that came from Pakistan, as it might have looked in 2002. A museum of old Norwegian farms with grass on the roof decided that this, too, is what Norwegian homes look like.

On the ground floor is a wine and spirits shop from 1904. It comes from Holmestrand, a small town further down the fjord. The town council kept an eye on it, and the profits went to good causes. Today only the state may sell wine in a shop. That part has not been put in a museum yet.`,
      source: 'https://norskfolkemuseum.no/en/the-apartment-building',
    },
    grande: {
      name: 'Villa Grande',
      icon: '🕯️',
      fact: '[Vidkun Quisling](quisling), who ruled for the Nazis during [the war](war), lived here. His name now means “traitor” in many languages. About 770 Jews were deported from Norway, and few came back. The house is now a centre for research on the Holocaust.',
      more: `The villa was begun in 1917 for a rich industrialist, who sold it before it was finished. It has 82 rooms. Quisling called it Gimle, after the hall in Norse myth where good people live on after the end of the world.

Norwegian police made most of the arrests, in the autumn of 1942. Whole families were put on ships, with what they could carry. At least 900 others got across the border to Sweden, helped by neighbours and strangers.

Quisling was shot for treason in 1945. The research centre moved in sixty years later. There is an exhibition and a library, and school classes come here to learn what happened, and how ordinary it looked.`,
      source: 'https://en.wikipedia.org/wiki/The_Holocaust_in_Norway',
      at: [-4.5, 8.4, 0.9],
      size: [2.4, 2.2],
    },
    fram: {
      name: 'Fram, the ship that wanted to get stuck',
      icon: '🧊',
      fact: 'Sea ice crushes ships. Fram was built round as a nut, so that the ice would squeeze her up instead. In 1893 [Fridtjof Nansen](nansen) froze her into the ice on purpose, and let it carry her across the Arctic for almost three years.',
      more: `Pieces of a ship wrecked off Siberia had turned up on the coast of Greenland. So the ice must be moving, Nansen thought, right across the top of the world. Experts called the plan madness.

The shipbuilder [Colin Archer](archer) gave Fram hardly any keel and nothing for the ice to grip. When it pressed hardest, in January 1895, the crew got ready to leave. The ship creaked, and rose. On board they had a warm saloon, and a windmill on deck that made electric light. The price was paid at sea, where the round hull rolled horribly.

Later she carried [Roald Amundsen](amundsen) to Antarctica. No wooden ship has been further north or further south. In the 1930s a house was built around her, shaped like a tent. You can walk on her deck. The smaller tent next door holds Gjøa, the first ship to sail the whole [Northwest Passage](nwpassage).`,
      source: 'https://en.wikipedia.org/wiki/Fram_(ship)',
      at: [10.9, 3.4, 2.9],
      size: [2.7, 2.5],
    },
    kontiki: {
      name: 'Kon-Tiki',
      icon: '🗿',
      fact: 'In 1947 six men and a parrot sailed from Peru on a raft of balsa logs, tied together with rope. 101 days and nearly 7,000 kilometres later they hit a reef in Polynesia. The captain, [Thor Heyerdahl](heyerdahl), had long been afraid of water.',
      more: `He believed that people from South America had settled the islands of the Pacific, and wanted to prove that it could be done with an ancient kind of raft. Everybody told him that the logs would sink or the ropes would snap.

Flying fish landed on deck at night, and collecting them was the cook’s first job in the morning. One day a whale shark came by, the largest fish in the world. It swam under the raft, with its head sticking out on one side and its tail on the other.

Was he right? Mostly not: language and genes show that the islands were settled from Asia. But in 2020 researchers found that Polynesians and South Americans did meet, around the year 1200. The film from the raft won an Oscar, and the raft itself is here.`,
      source: 'https://www.worldhistory.org/Kon-Tiki_Expedition/',
      at: [7.4, 3.4, 1.1],
      size: [2.1, 2],
    },
    gol: {
      name: 'The church that waited for snow',
      icon: '⛪',
      fact: 'This [stave church](stavechurch) is about 800 years old, and stood in Gol, a village in the mountains. When Gol wanted a new church, [King Oscar II](oscar2) paid to have the old one moved here. The logs waited through two winters, as there was no snow for the sledges.',
      more: `Heavy loads in Norway used to travel in winter, when snow and ice made roads out of everything. In 1884 the timber finally arrived, and the church was put up again, piece by piece. Parts had been lost over the centuries, and were copied from another stave church, at Borgund.

The king had begun to collect old wooden buildings on his land here in 1881. It is often called the first open-air museum in the world, ten years older than Skansen in Stockholm. Later it became part of the Folk Museum, but the church itself still belongs to the king.

Look for the dragons on the roof. They sit beside the crosses, just in case.`,
      source: 'https://en.wikipedia.org/wiki/Gol_Stave_Church',
      at: [0.3, -2.8, 3.1],
      size: [1.9, 1.9],
    },
    oscarshall: {
      name: 'Oscarshall',
      icon: '🏰',
      fact: 'A small castle built for pleasure, for King Oscar I, and finished in 1852. He filled it with Norwegian art. In the dining room ten paintings by [Adolph Tidemand](tidemand) follow a farming family from the cradle to the grave.',
      more: `It has a tower, battlements and a view over the bay, and no use at all in a war. The king ruled both Sweden and Norway in the years of [the union](union). At a time when Norwegians were busy finding out what was Norwegian, he put ordinary farmers on the walls of a palace.

The royal family used it for outings, and let people come and look. It still opens for visitors in summer.`,
      source: 'https://www.royalcourt.no/artikkel.html?tid=80429',
      at: [5.4, -5.5, 3],
      size: [2.1, 2.1],
    },
  },
  topics: {
    folkmuseum: {
      name: 'Norsk Folkemuseum',
      when: 'Open-air museum, since 1894',
      text: 'The Norwegian Folk Museum has moved more than 150 old buildings here from all over the country: farms, storehouses, town houses, a petrol station and a stave church. The church is from the 1200s, the petrol station from 1928. Between them you can walk from valley to valley in ten minutes, which used to take weeks.',
      source: 'https://en.wikipedia.org/wiki/Norwegian_Museum_of_Cultural_History',
    },
    heyerdahl: {
      name: 'Thor Heyerdahl',
      when: 'Explorer, 1914–2002',
      text: 'A zoologist from the coastal town of Larvik, who became one of the most famous Norwegians of his century by crossing oceans in boats that no sailor would insure. Scholars often disagreed with his theories. He answered by building another boat. His book about the Kon-Tiki raft was read all over the world, and he used his fame to warn early on about oil and rubbish in the sea.',
      source: 'https://www.kon-tiki.no/en/about-thor-heyerdahl',
    },
  },
})
