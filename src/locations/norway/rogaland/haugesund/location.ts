import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Haugesund & Karmøy',
  kind: 'area',
  tagline: 'A town that herring built, next to the strait that gave Norway its name. With kings, film stars and a stone that must not fall.',
  coords: [59.41, 5.27],
  secrets: {
    marilyn: {
      name: 'Marilyn on the quay',
      icon: '💋',
      difficulty: 'easy',
      clue: 'A lady in a white dress is sitting by the harbour. She has not been to Haugesund before, and she is not cold.',
      fact: 'Marilyn Monroe’s birth certificate names Martin Edward Mortensen as her father, and people here say his family came from Haugesund. So the town put up a statue of her in the 1990s, on the quay, looking out over the boats.',
      more: `She was born Norma Jeane in Los Angeles in 1926, and never met him. For decades Haugesund was very fond of its nearly-daughter.

Then came 2022, and a DNA test for a documentary. Her father was somebody else: a man called Gifford, who worked at the same film company as her mother.

Nobody has suggested moving the statue. A town with a film festival can use a film star, and she does have a good view of the boats. The sculptor was [Nils Aas](nilsaas).`,
      source: 'https://www.atlasobscura.com/places/haugesund-marilyn-monroe-statue-norway',
    },
    amanda: {
      name: 'And the winner is',
      icon: '🎬',
      difficulty: 'medium',
      clue: 'By the theatre in the town a strip of red carpet lies rolled up. It has one very important week a year.',
      fact: 'Norway’s Oscar is called Amanda, and she is from Haugesund. The film prize is named after a girl in an old sailors’ song, “Amanda from Haugesund”. The statuette weighs 2.5 kilos, so winners should bring both hands.',
      more: `The Norwegian film festival is held here every August, with film people from all over the country. The Amanda was handed out for the first time in 1985.

A larger Amanda stands outside the old theatre, Festiviteten. The actor [Liv Ullmann](ullmann) unveiled her. On the main street there is a walk of fame, like the one in Hollywood, with the names of winners in the pavement. It is shorter, and there is more rain on it.`,
      source: 'https://en.wikipedia.org/wiki/Amanda_Award',
    },
    jazz: {
      name: 'Fish with brass',
      icon: '🎺',
      difficulty: 'easy',
      clue: 'A barrel at the end of the quay is humming. Something in there has rhythm.',
      fact: 'Two things came to Haugesund by sea and made the town happy: herring and jazz. Every August the festival Sildajazz, “Herring Jazz”, fills it with some 70 bands. A thousand children march in the parade.',
      more: `It began in 1987 with four bands and the kind of jazz that makes grandparents dance. Today there are close to 400 musicians and more than 200 concerts, in halls and pubs, on boats and in the street.

Towns in Norway like to have a festival, and like to be the only one with theirs. The people of Molde, further north, have a jazz festival too. Theirs is older. Ours has fish.`,
      source: 'https://en.wikipedia.org/wiki/Sildajazz',
    },
    needle: {
      name: 'Nine centimetres to go',
      icon: '🪡',
      difficulty: 'medium',
      clue: 'A very tall stone leans towards the wall of the old church. A priest goes past it every evening, and looks up.',
      fact: 'The stone beside the church at Avaldsnes is called the Virgin Mary’s Needle. It leans, and only about nine centimetres are left. The day it touches the wall, the story goes, is the day the world ends.',
      more: `It is 7.2 metres tall, and was once taller. There are marks of chopping at the top, and people had an explanation ready: the priests used to climb up at night and knock off a piece, whenever it got too close.

The stone is much older than the church. There used to be several here, raised long before anybody in Norway had heard of the Virgin Mary. The church was built around 1250, right next to it, and nobody dared to move the stone. Or nobody could.`,
      source: 'https://en.wikipedia.org/wiki/Avaldsnes_Church',
    },
    copper: {
      name: 'A very big export',
      icon: '🗽',
      difficulty: 'medium',
      clue: 'On the west side of the big island there is a lady with a torch. You may have seen her sister, in a larger harbour.',
      fact: 'The mine at Visnes once sent copper to France. In the 1980s an American laboratory compared some of it with the skin of the Statue of Liberty, and found it very likely that the statue is made of copper from this village.',
      more: `The mine opened in 1865, and was run by Frenchmen and Belgians who knew what they were looking for. For some years no mine in Norway had more workers. A village grew up around it, with a good deal of French spoken in the better houses.

The old papers are gone, so no one can prove it. That has not stopped Visnes from putting up a small Statue of Liberty of its own.

Copper is reddish brown when it is new. The statue in New York was, too. Rain and sea air took about 20 years to make her green.`,
      source: 'https://snl.no/Vigsnes_kobberverk',
    },
    maidens: {
      name: 'Do not wave at saints',
      icon: '🪨',
      difficulty: 'hidden',
      clue: 'Five thin figures stand together near the high bridge. They have been waiting for the same man for a thousand years.',
      fact: 'Five girls stood here and waved at King [Olav](olav) as he sailed by, on his way to make people Christian. He told them to turn to stone until he came back. He forgot. They are known as the Five Foolish Virgins.',
      more: `So says the legend. The stones are older than the king by about 700 years. They stand in a star around a grave, and in the grave archaeologists found burnt bones, a bronze vessel and claws of a bear, probably from the fur the dead person was wrapped in.

The place was well chosen. All ships along the coast had to go through the strait just below, and nobody could miss five stones up to five metres high. Perhaps they were meant as a greeting after all.`,
      source: 'https://www.fjordnorway.com/en/see-and-do/the-five-wayward-virgins',
    },
  },
  sights: {
    quay: {
      name: 'Smedasundet and the herring',
      icon: '🐟',
      at: [0.25, -7.1, 1],
      size: [1.6, 2.4],
      fact: 'In the 1800s enormous shoals of herring came to this coast, and a few houses by a narrow strait became a town. Once a year people here say thank you: they lay a table 365 metres long in the main street, and serve herring.',
      more: `The fish was salted in barrels and shipped to countries around the Baltic. The boats of the fishermen filled half the strait. Haugesund became a town of its own in 1854.

Herring has a bad habit: it moves. It may come to the same coast for sixty years, and then one winter it does not. Around 1870 it stayed away, and it has come and gone since. The town learnt to build ships, sail them and work for the oil fields instead.

The quay is now for eating, talking and looking at other people’s boats. The long table comes out on a Saturday in August. It is free, and there is a queue.`,
      source: 'https://www.fjordnorway.com/en/inspiration/festival-summer-in-haugesund-and-haugalandet',
    },
    townhall: {
      name: 'The pink town hall',
      icon: '🎁',
      fact: 'Most towns pay for their town hall. This one was a present. When the shipowner Knut Knutsen turned 50 in 1921, he and his wife Elisabeth gave the town a million kroner to build it. It was finished ten years later, and it is pink.',
      more: `Nobody knows of a rule that says a town hall must be grey, but most architects seem to think there is one. Gudolf Blakstad and Herman Munthe-Kaas did not. The building was ready in 1931, with columns, frescoes and a colour you would expect on a cake.

It took ten years because times were hard, and for four of them nothing happened at all. The colour has not been changed since. Visitors ask when it will be painted. It has been.`,
      source: 'https://en.wikipedia.org/wiki/Haugesund_City_Hall',
    },
    haraldshaugen: {
      name: 'Haraldshaugen',
      icon: '👑',
      fact: 'In 872, the sagas say, [Harald Fairhair](harald) became the first king of all Norway. A thousand years later the country put up this column for him, 17 metres high. Around it stand 29 stones, one from each part of the kingdom.',
      more: `The crown prince came to unveil it on 18 July 1872, with ships, flags and long speeches. At the time Norway was in a union with Sweden, and it felt good to remember that the country had been one long before that.

The writer [Snorri](snorri) says that Harald was buried near Haugesund, and people decided that it must have been here. There is no proof. Nobody has found a king here. But the stones around the column carry the names of all the old counties, so at least the rest of Norway is present.`,
      source: 'https://en.wikipedia.org/wiki/Haraldshaugen',
    },
    avaldsnes: {
      name: 'Avaldsnes, the king’s doorstep',
      icon: '⛵',
      fact: 'Outside, the open sea. Inside, a narrow strait that every sensible ship used: Nordvegen, “the way north”. That is where the name Norway comes from. The king lived at the narrowest part, and there was no way round him.',
      more: `The current in Karmsundet is so strong that ships often had to wait here for it to turn. That gave the lord of the place plenty of time to come down and ask for something. There were chieftains here for more than a thousand years, and [Harald Fairhair](harald) made it his main farm around 870.

The stone church is from about 1250 and was the king’s own. On the island Bukkøy just below there is a Viking farm, built in our time, with a longhouse 25 metres long.

The ground is full of history. In 2023 archaeologists told the world that their radar had seen the shape of a ship, about 20 metres long, in a mound that everybody thought was empty.`,
      source: 'https://fjordnorway.com/en/attractions/avaldsnes',
    },
    skudeneshavn: {
      name: 'Skudeneshavn',
      icon: '🏘️',
      fact: 'At the southern tip of [Karmøy](karmoy) lies a town of small white houses, 225 of them with the boathouses, along a street hardly wider than a cart. The herring paid for most of it, in some very good years between 1840 and 1860.',
      more: `When the herring left around 1870, nobody had any reason to pull the houses down and build bigger ones. It is a sad reason, but the result is lovely. The old town is now regarded as one of the best kept in Europe, and has been protected since 2018.

The men went to sea instead, and came home with ideas. Look for fine door frames and columns on houses the size of a garage.

For four days every summer the harbour fills up with some 600 boats, many of them old and wooden, and more than 30,000 people come to look at them.`,
      source: 'https://en.wikipedia.org/wiki/Skudeneshavn',
    },
  },
  topics: {
    harald: {
      name: 'Harald Fairhair',
      when: 'King, about 850–932',
      text: 'The first king of all Norway, or of as much of it as he could reach. He won his most important battle at Hafrsfjord, south of here, and had farms along this coast where he lived in turn. Nearly everything we know about him was written down in Iceland 200 to 300 years later, by people who loved a good story. So we know a great deal about his hair, and less about the rest.',
      source: 'https://en.wikipedia.org/wiki/Harald_Fairhair',
    },
    ullmann: {
      name: 'Liv Ullmann',
      when: 'Actor and director, born 1938',
      text: 'Norway’s greatest film star. She became world famous in the films of the Swedish director Ingmar Bergman, such as Persona and Scenes from a Marriage, where her face often says more than the words. She was nominated for the Oscar twice, and received an honorary one in 2022.',
      source: 'https://en.wikipedia.org/wiki/Liv_Ullmann',
    },
    nilsaas: {
      name: 'Nils Aas',
      when: 'Sculptor, 1933–2004',
      text: 'One of the best-loved artists in Norway. He made the tall, thin statue of King Haakon VII in Oslo, and designed two of the coins people still have in their pockets. He grew up at Inderøy in Trøndelag, where a workshop he designed himself shows his work. He liked to say little, and let the shape do the talking.',
      source: 'https://en.wikipedia.org/wiki/Nils_Aas',
    },
  },
})
