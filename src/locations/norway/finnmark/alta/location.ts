import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Alta',
  kind: 'area',
  tagline: 'Pictures that are seven thousand years old, a church like the northern lights, and the biggest canyon in the north. Mind the salmon.',
  coords: [69.93, 23.3],
  was: ['norway/nordkapp#haldde', 'norway/nordkapp#sled', 'norway/nordkapp#copper', 'norway/nordkapp#cathedral', 'norway/nordkapp#carvings', 'norway/nordkapp#canyon'],
  secrets: {
    sled: {
      name: 'Fourteen engines',
      icon: '🛷',
      difficulty: 'easy',
      clue: 'It is loud in the snow south of Alta. Everybody there would like to leave now, please.',
      fact: 'Finnmarksløpet, the longest dog sled race in Europe, starts and ends in Alta every March. Teams of up to 14 dogs run to Kirkenes, almost at the Russian border, and back again: more than 1,000 kilometres.',
      more: `The race began in 1981 with three teams. Now most of the town comes to the start, and many follow the dots on the map all night, because every sled carries a tracker.

The person on the sled is called a musher. The dogs wear little socks to protect their paws, and vets look them over at the checkpoints. A dog that is tired gets a ride on the sled and then a rest. The musher sleeps last, if at all.

The dogs know very well what the start means. They howl, bounce and pull. Then the rope is let go, and it is suddenly silent.`,
      source: 'https://en.wikipedia.org/wiki/Finnmarksl%C3%B8pet',
    },
    copper: {
      name: 'Tennis, anyone?',
      icon: '🎾',
      difficulty: 'medium',
      clue: 'An English church, an English chimney and an English garden, at the bottom of an Arctic fjord.',
      fact: 'In 1826 an English company opened a copper mine in Kåfjord, near Alta. By 1840 it had 651 workers and was the biggest works in Norway. Specialists came from Cornwall, and the manager had a tennis court.',
      more: `There were Norwegians, Sámi, Swedes, [Kvens](kvens) and Cornish people in the village, which had a shop, a school and a doctor. Beside the tennis court there was a bowling alley. In winter the sorting of the ore stopped: it was too dark to tell the stones apart, even at midday.

The church from 1837 is in the English style. The mine closed for good in 1909, and in 1944 German soldiers burned the village. Only the church was left standing.

It is quiet now, but you can still walk among the walls and the heaps of stone.`,
      source: 'https://www.cousinjacksworld.com/destinations/cornish-alten/',
    },
    haldde: {
      name: 'The highest cow in Finnmark',
      icon: '🐄',
      difficulty: 'hidden',
      clue: 'There is a small stone castle on the highest peak west of Alta. Somebody is on the way up with the milk.',
      fact: 'The world’s first permanent northern lights observatory was built on this mountain top in 1899, 900 metres up. Later, scientists’ families lived here all year. Three children were born at the top, and a cow was brought up to give them milk.',
      more: `Kristian Birkeland wanted to know what the northern lights are made of, and to get close to them he spent a winter on this summit. Storms of 50 metres a second were common up here. Some reached more than 70, well above hurricane force.

From 1912 a few families lived here together, with passages under the ground between the houses. They also warned the fishermen on the coast when a storm was on its way.

The work moved to Tromsø in the 1920s, and in 1944 German soldiers burned the buildings. They have been repaired. It is a nine-kilometre walk from the fjord.`,
      source: 'https://hgss.copernicus.org/articles/12/1/2021/',
    },
    market: {
      name: 'Two grouse for a sack of flour',
      icon: '🧺',
      difficulty: 'easy',
      clue: 'In Bossekop, by the fjord, there is snow on the square and nobody has any change.',
      fact: 'People from all over the north met in Bossekop in December and March to trade: reindeer meat, grouse and skins for fish, flour, coffee and cloth. The market is still held, now with a sports club in charge.',
      more: `It was made official in 1836, with three days each time. By then it had already been going for hundreds of years.

[Sámi](sami) families came from far away with loaded sledges. [Kvens](kvens) and Norwegians from the valleys and the coast met them there, and merchants came from Tromsø, Hammerfest and Finland. In 1875 goods worth 120,000 kroner changed hands, which would be about 6.5 million today.

The spring market is now part of a winter festival, in the same days as the great dog race.`,
      source: 'https://visitalta.no/en/article/bossekop-market-the-meeting-place-in-the-north/',
    },
    slate: {
      name: 'A stone like a book',
      icon: '📖',
      difficulty: 'hidden',
      clue: 'Up in the hills south of the town, somebody knocks on a stone and waits for it to open.',
      fact: 'The hills above Alta are made of slate, a stone in thin layers. Hit it in the right place and it opens like a book. People here have made roof tiles of it since the 1800s, and still do.',
      more: `It started with small quarries that families ran themselves, high up in the hills. Many people in Alta still have a grandparent who worked there.

The old skill has not gone away: the tiles are still shaped in the traditional way. At Pæskatun, next to a working quarry, you can watch it done.

Long before anybody needed a roof tile, people in the Stone Age made knives and arrowheads out of slate.`,
      source: 'https://visitalta.no/en/supplier/paeskatun/',
    },
  },
  sights: {
    cathedral: {
      name: 'The Northern Lights Cathedral',
      icon: '⛪',
      fact: 'Alta’s church is a ribbon of titanium that winds itself 47 metres up towards the sky, like the northern lights over it. It opened in 2013. By night the metal picks up whatever colours are going on above.',
      more: `Alta is one of the best places to see the northern lights: far north, but with drier and clearer air than most of the coast. That is why the first scientists who studied them came here.

It is the biggest town in Finnmark, and yet it has three centres instead of one. They grew as separate villages, and people still live spread out among the pines. So when the town wanted a church everybody could see, it held a competition, in 2001.

Inside, daylight falls through tall, narrow slits, and a bronze Christ more than four metres tall stands looking up.`,
      source: 'https://www.designboom.com/architecture/schmidt-hammer-lassen-architects-cathedral-of-the-northern-light-inaugurated/',
    },
    carvings: {
      name: 'The rock carvings of Alta',
      icon: '🐻',
      fact: 'People carved thousands of pictures into the rocks by this fjord, from about 7,000 to 2,000 years ago: reindeer, bears, boats, hunters on skis. They worked at the water’s edge. The highest pictures are the oldest.',
      more: `How does that work? In the Ice Age, kilometres of ice pressed the land down. When it melted the land began to rise, slowly, and it has not finished. Every few hundred years the shore had moved, and there was fresh, smooth rock for new pictures.

A herd of reindeer is driven into a fence. Bears leave rows of footprints that walk over everything. Boats have heads of elk at the front. Nobody knows what it all meant.

They were noticed only in 1973, under moss and grass. Now more than 6,000 are known, and they are a [World Heritage Site](worldheritage). Many were painted red in our own time, so that visitors could see them. Most of that paint has now been taken off again, because it wears the rock.`,
      source: 'https://www.altamuseum.no/en/the-rock-art-of-alta',
    },
    canyon: {
      name: 'The Alta river and its canyon',
      icon: '🎣',
      fact: 'The Alta has cut one of the largest canyons in Northern Europe, up to 400 metres deep. It is also one of the best salmon rivers in the world. People fish it from long, narrow boats, in the light summer nights.',
      more: `British dukes and lords have come here for the salmon since the 1800s. A Duke of Roxburghe liked it so much that his family went on coming for generations. Fish of more than 20 kilos are still caught here.

The lord sat in the middle. The real work was, and is, done by two local boatmen, one at each end, who know every stone. The skill goes from parent to child.

Local people have run the fishing together since 1725. About 700 licences a year are handed out among them by drawing lots. In the 1970s a power station was planned higher up, and the fight over it changed Norway. That story is told in Karasjok.`,
      source: 'https://en.wikipedia.org/wiki/Altaelva',
    },
    tirpitz: {
      name: 'The battleship in the fjord',
      icon: '⚓',
      fact: 'The German battleship [Tirpitz](tirpitz) hid in Kåfjord for much of the war. In September 1943 British sailors crept in with submarines for just four people each, and laid explosives under her. She was out of action for half a year.',
      more: `Tirpitz was one of the biggest warships in Europe. From here she could reach the ships that carried supplies to the Soviet Union. It was often enough that she was there.

Six of the tiny submarines were towed from Scotland, each behind a big one. Some were lost on the way. Two got through the nets and put down their charges. Their crews were seen and taken on board the very ship they had just mined, and had to wait there for the bang. Nine of the men who set out did not live through it.

She was repaired, bombed again, and moved to Tromsø, where she was sunk in November 1944. The small museum in Kåfjord has one of the largest collections of things from the ship.`,
      source: 'https://en.wikipedia.org/wiki/Operation_Source',
    },
  },
})
