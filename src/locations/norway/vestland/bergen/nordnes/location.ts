import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Nordnes',
  kind: 'area',
  tagline: 'A finger of land pointing out to sea. Swimmers, sardines, and penguins on the end.',
  coords: [60.4, 5.3041],
  pin: [2.5, 8.2, 0.3],
  secrets: {
    pebble: {
      name: 'The stolen pebble',
      icon: '🐧',
      difficulty: 'easy',
      clue: 'Three residents of the aquarium own one very nice stone. They do not agree on which three.',
      fact: 'The gentoo penguins at Bergen’s aquarium build nests of pebbles, and a good pebble is worth having. In the wild, gentoos give them to their partners, and also steal them from the neighbours’ nests.',
      more: `The stones have a job to do. They lift the eggs off the wet ground, so a proper nest needs a great many of them.

You may have heard that a penguin searches the whole beach for one perfect stone to propose with. Biologists are less romantic about it: the stone is building material. Then again, somebody who brings you building material every day is not the worst choice.`,
      source: 'https://www.discoverwildlife.com/animal-facts/birds/why-do-penguins-give-stones-to-each-other',
    },
    earstone: {
      name: 'How old is a cod?',
      icon: '🎂',
      difficulty: 'medium',
      clue: 'Up on the roof of the marine scientists, a fish has something in its ear.',
      fact: 'A fish has small stones in its ears, and they grow a ring for every year, like a tree. At the Institute of Marine Research, next door to the aquarium, people count the rings to find out how old the fish is.',
      more: `The rings tell more than the age. When a cod lives in cold water near the ice, it grows slowly and the rings lie close together. In warmer water they are wider apart. The stones are called otoliths, which is simply Greek for “ear stones”.

Herring are read from their scales instead. Johan Hjort and his team in Bergen worked that out in the early 1900s, and got lucky: an enormous number of herring had just been born, all in the same year. Year after year they could follow the same crowd as it grew older. It showed that a few good birth years can feed a whole fishery.

Knowing the ages helps to decide how many fish can be caught without emptying the sea. Difficult ear stones are discussed at meetings, where experts from Norway and Russia have compared their answers.`,
      source: 'https://hi.no/en/hi/temasider/ocean-and-coast/otoliths',
    },
    totem: {
      name: 'A very tall birthday present',
      icon: '🎁',
      difficulty: 'medium',
      clue: 'Something at the very tip of the park has come a long way by ship.',
      fact: 'When Bergen turned 900 in 1970, its twin city Seattle in the USA sent a totem pole. It arrived by ship on 15 August, and has looked out to sea from the tip of Nordnes ever since.',
      more: `Totem poles come from the Indigenous peoples of the Pacific coast of North America. A pole is carved from a single great tree, often a cedar. The figures can be family emblems, ancestors, or characters from a story that belongs to one particular family.

They were never idols, and nobody prayed to them. The saying about being “low man on the totem pole” is a misunderstanding too: the figure at the bottom is often one of the most important.

This one came from a coast rather like ours: fjords, forest, salmon and plenty of rain.`,
      source: 'https://www.bergen.kommune.no/hvaskjer/tema/bergen-byarkiv-forteller/byhistorie/manedens-dokument/det-regnet-gaver-over-byen',
    },
    witchstone: {
      name: 'The witch stone',
      icon: '🕯️',
      difficulty: 'medium',
      clue: 'A tall grey stone among the trees. Take your time here.',
      fact: 'On 7 April 1590 [Anne Pedersdotter](annepeders) was burned here on Nordnes, accused of witchcraft. She said she was innocent until the end. This stone, from 2002, remembers her and everyone else killed in the same way.',
      more: `The words on it speak of 350 victims of a miscarriage of justice between 1550 and 1700. Historians argue about the exact number, but there were hundreds in Norway, and most of them were women.

There was no magic in it. Trials like these grew out of illness, bad luck, fear and quarrels between neighbours. Somebody had to be blamed, and once a person had been named, it was very hard to get free again.

Several priests in the city protested against the sentence on Anne. It did not help. The stone was put up so that people would think of what a court, and a crowd, can do.`,
      source: 'https://en.wikipedia.org/wiki/Anne_Pedersdotter',
    },
    nattjazz: {
      name: 'Packed like sardines',
      icon: '🎷',
      difficulty: 'easy',
      clue: 'There is a large tin on the quay by the old factory. By night it hums.',
      fact: 'Nattjazz, “night jazz”, began in 1973, because the city’s big music festival went to bed too early. Since 1994 its home has been an old sardine factory on Nordnes. In late May the music goes on deep into the bright night.',
      more: `The very first headliner was the American saxophonist Dexter Gordon.

The main stage is called Røkeriet, “the smokehouse”. Norwegian sardines were smoked before they went into the tin, which gave them their taste. Strictly speaking they were not sardines at all, but a smaller cousin called brisling.`,
      source: 'https://www.nattjazz.no/en/om-nattjazz',
    },
    brothers: {
      name: 'My brother the king',
      icon: '👑',
      difficulty: 'hidden',
      clue: 'On the square halfway up, somebody made of marble is up to his neck in it.',
      fact: 'The square Klosteret means “the monastery”. King Eystein founded one here around 1110, while his brother and fellow king, Sigurd, was away on a crusade. Nothing is left above ground, but a small marble head of Eystein was found.',
      more: `The sagas, the old stories of the kings, let the two brothers quarrel over a drink about who was the better man. Sigurd had fought battles all the way to Jerusalem. Eystein had built churches, harbours and this monastery at home, and thought that was of more use to people.

Then it got childish. Sigurd said he could always pull his brother under water when they swam. Eystein answered that he was better on skis.

The head has a crown and the words “Eystein Rex”, King Eystein. It is one of the oldest portraits of any Norwegian, and belongs to the museum in Bergen.`,
      source: 'https://snl.no/%C3%98ystein_1._Magnusson',
    },
    shiphouse: {
      name: 'A house from leftovers',
      icon: '⛵',
      difficulty: 'hidden',
      clue: 'One small house down by the water has a porthole for a window. It has not quite settled down.',
      fact: 'Wooden ships were built on this shore from the 1780s. Carpenters, smiths and riggers lived close to the yard, and many of their houses were partly built of what was left over from the ships.',
      more: `The yard was called Georgernes Verft, “the Georges’ yard”, after its two founders. Both of them were named Georg.

Its best years came after 1853 with Annanias Dekke, who had learned his trade in Boston in America. Under him 41 sailing ships and 15 wooden steamers slid into the fjord here. Then iron and steam won, and the last work was done around 1912.`,
      source: 'https://kringom.no/en/midthordland/bergen/verftet',
    },
    america: {
      name: 'The boat to America',
      icon: '🗽',
      difficulty: 'medium',
      clue: 'On the far side a ship lies at the quay, with smoke in her funnels. Somebody is running late.',
      fact: 'In June 1913 the liner Kristianiafjord called at Bergen on her first trip to New York. At last there was a big Norwegian ship straight across the Atlantic. Until then, most people leaving for America had to go by way of Britain.',
      more: `More than 800,000 Norwegians moved to North America, most of them between 1860 and 1930. Only Ireland sent away a larger share of its people. They left because land and work were scarce, and because a cousin had written home about how flat Minnesota was.

The other famous boat from Bergen went to Newcastle in England. That route opened in 1890 and stopped in 2008. People here still sigh when it is mentioned.

The big old house by the quay is Tollboden, the customs house from around 1760, where they looked through your luggage.`,
      source: 'https://en.wikipedia.org/wiki/SS_Kristianiafjord_(1912)',
    },
    beffen: {
      name: 'Electric, twice',
      icon: '⚡',
      difficulty: 'easy',
      clue: 'On the harbour side a very small ferry goes back and forth without making a sound.',
      fact: 'This tiny ferry crosses the harbour in a few minutes. It ran on batteries as early as 1894. Then engines took over, with noise and smoke. Since 2015 it has been electric again.',
      more: `People call it Beffen, which is what you get when you try to pronounce B.E.F. The letters stand for Bergens Elektriske Færgeselskab, “Bergen’s electric ferry company”. The name stayed on through all the years when there was nothing electric about it.

In the 1890s the company had several boats and routes. Today there is one crossing left, between the church quay here and the old wharf, Bryggen. Many of the passengers are simply on their way to work.`,
      source: 'https://no.wikipedia.org/wiki/Beffen',
    },
  },
  sights: {
    nykirken: {
      name: 'Nykirken, the new church',
      icon: '⛪',
      fact: '“The new church” is from 1621. After one of its fires it was rebuilt in the 1760s, but money ran short, and the tower got a low cap instead of the tall spire on the drawing. The spire was finally built in 1956.',
      more: `It has burned four times: in 1623, before it was two years old, in 1660, in 1756 and in 1800. Then in 1944 a ship full of explosives blew up in the harbour, and the church was badly damaged once more.

When it had to be rebuilt yet again, the architects took out the old plans by Johan Joachim Reichborn. He had designed the church almost two hundred years earlier, spire and all. This time the spire was included.

The harbour side of Nordnes was hit hard during the war, and much of it had to be built again. That is why there are blocks of flats on this side of the hill, and old white houses on the other.`,
      source: 'https://no.wikipedia.org/wiki/Nykirken_(Bergen)',
      at: [7, -4, 4.5],
      size: [2.8, 1.6],
    },
    aquarium: {
      name: 'The aquarium',
      icon: '🦭',
      fact: 'Bergen’s aquarium opened in 1960, and was thought to be the largest and most modern in Northern Europe. The stars today are California sea lions, penguins and otters. Feeding time draws a crowd, and not only of sea lions.',
      more: `Is it a seal or a sea lion? Look at the ears. A sea lion has small ear flaps, a seal only has holes. Then wait until it moves. A sea lion can turn its back flippers forwards and walk on all four. A seal has to wriggle along on its belly.

There are no wild sea lions in Norway. Seals, on the other hand, are common all along the coast, and may well be watching from the water outside.`,
      source: 'https://en.wikipedia.org/wiki/Bergen_Aquarium',
      at: [-9.3, -1.45, 1.7],
      size: [2.9, 1.4],
    },
    seabath: {
      name: 'The sea pool',
      icon: '🏊',
      fact: 'Nordnes Sjøbad is an open-air pool filled with sea water and warmed to about 30 degrees. It opens a few days a week in winter too, so people in Bergen swim in warm water while snow falls on their hats.',
      more: `People have bathed in this park for more than a century. The pool is 25 metres long, and beside it a ladder leads down into the real sea, for those who think 30 degrees is cheating.

The recommended order is sea first, then pool, then sauna. The other way round needs a stronger character.`,
      source: 'https://nordnessjobad.no/om-nordnes-sjobad/',
      at: [-9.25, 2.5, 1.2],
      size: [3, 1.5],
    },
    fort: {
      name: 'Fredriksberg fort',
      icon: '🏰',
      fact: 'Work on this fort began in 1667, two years after a sea battle in Bergen’s own harbour. It was ready around 1706, waited for the enemy until 1872, and never fought anybody. Then the weather people moved in, and had plenty to do.',
      more: `From 1903 to 1985 it was a weather station, in one of the rainiest cities in Europe. The tall signal mast is from that time.

It was also a good place to watch for fire, which in a town of wooden houses was the enemy that did come. The small white lookout tower was built for that, and was busiest from 1905 to 1926.

Today the old gunpowder store belongs to Nordnæs Bataillon, a brigade of children with drums and wooden rifles. It is probably the loudest the fort has ever been.`,
      source: 'https://www.bergen.kommune.no/hvaskjer/tema/badevann-og-parker/parker-og-byrom/bergenhus/fredriksberg-festning-pa-nordnes',
      at: [2.3, 0.75, 3.6],
      size: [3, 2],
    },
    verftet: {
      name: 'USF Verftet',
      icon: '🐟',
      fact: 'USF stands for United Sardine Factories. From 1910 this was one of the biggest sardine factories in Norway. When the tins stopped in the 1980s, artists moved in. Now it is full of studios, stages and dancers, with a café on the quay.',
      more: `“Verftet” means the shipyard: before the sardines, wooden ships were built here.

A Norwegian sardine is usually a brisling, a fish hardly longer than a finger. It was smoked, laid in the tin by hand, head by tail, and sent all over the world.

When the sun does come out in Bergen, everybody goes to the quay at Verftet at the same time. You sit very close together, side by side, slightly oily with sun cream. The building feels at home.`,
      source: 'https://en.wikipedia.org/wiki/Georgernes_Verft',
      at: [3.4, 4.65, 2],
      size: [3.7, 1.2],
    },
    lanes: {
      name: 'The narrow lanes',
      icon: '🛋️',
      fact: 'A lane in Bergen is called a “smau”. This one, Knøsesmauet, runs between white wooden houses, and like most of them it is too narrow for a car. Some are so steep that they are stairs. Moving house takes friends.',
      more: `The houses are small because the people were: not in size, but in income. Sailors, craftsmen and factory workers lived here, often several families to a house.

Living this close means that you know what your neighbours have for dinner. It also means geraniums on every step, cats with three homes, and somebody to hold the other end of the sofa.`,
      source: 'https://www.worldhistory.org/image/14488/traditional-smau-bergen/',
      at: [12.65, 2.6, 2.7],
      size: [2.5, 3.2],
    },
  },
  topics: {
    annepeders: {
      name: 'Anne Pedersdotter',
      when: 'Died in 1590',
      text: 'A clergyman’s wife in Bergen, and a widow from 1575. She was accused of witchcraft once already in the 1570s, but was cleared. The rumours never stopped. In 1590 she was blamed for illness and for the death of a child. She answered: “Many children die in the city, I haven’t killed them all.” It did not save her. A play about her from 1908 became the film Day of Wrath by the Danish director Carl Theodor Dreyer.',
      source: 'https://en.wikipedia.org/wiki/Anne_Pedersdotter',
    },
  },
})
