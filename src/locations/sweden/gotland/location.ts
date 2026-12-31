import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Gotland',
  kind: 'area',
  tagline: 'An old coral reef in the middle of the Baltic, with roses, grey sheep, and more churches than it knows what to do with.',
  coords: [57.42, 18.5],
  secrets: {
    stanga: {
      name: 'The Olympics of Stånga',
      icon: '🪵',
      difficulty: 'easy',
      clue: 'In the south of the island somebody is holding up a very long pole, and it is starting to wobble.',
      fact: 'Every July about 2,000 people come to the village of Stånga to compete in sports that hardly anybody else plays. They throw a tree trunk as far as they can. Then two of them sit down on a pole and fight with pillows.',
      more: `The official name is Stångaspelen, the Stånga Games, but people like to call it the Gotland Olympics. It takes five days. The first one was in 1924, and some of the games are said to go back to the Vikings.

There is varpa, where you throw a flat stone as close to a stick as you can. There is pärk, a ball game for two teams. And there are contests that need no equipment at all, only a friend: tug of war back to back, or lying on the ground and hooking legs.`,
      source: 'https://en.wikipedia.org/wiki/St%C3%A5nga_Games',
    },
    truffle: {
      name: 'The lumps in the garden',
      icon: '🐕',
      difficulty: 'medium',
      clue: 'In the middle of the island grow hazel and oak. A dog with a good nose is busy there.',
      fact: 'In 1996 somebody on Gotland was weeding the garden and pulled up some odd black lumps. A student came to look, and dug up a truffle of 225 grams. The lumps paid for the island’s first truffle dog.',
      more: `The Burgundy truffle is a mushroom that lives underground, among the roots of hazel and oak, and it is worth a good deal of money. It had been found in Sweden only three times before. Gotland turned out to be full of it: nearly fifty places are known by now. The student, Christina Wedén, became one of the world’s experts.

You cannot see a truffle, but you can smell it, if you are a pig or a dog. Dogs are preferred, because they are less keen on eating what they find. Less, not never: you have to be quick with the biscuit.`,
      source: 'https://www.uu.se/en/news/2022/2022-06-13-christina-weden-puts-swedish-truffles-on-the-world-map',
    },
    hoard: {
      name: 'Twenty minutes too early',
      icon: '🪙',
      difficulty: 'hidden',
      clue: 'North-west of Slite a man is walking up and down a ploughed field. He is listening.',
      fact: 'In July 1999 a TV crew filmed in this field, for a report about stolen treasure. They found next to nothing and left. Twenty minutes later the metal detector howled. It is the largest Viking silver treasure in the world.',
      more: `There were two heaps of silver, 67 kilos in all: hundreds of arm rings, and 14,295 coins, most of them Arabic. Somebody had put them under the floor of a shed in the 800s and never came back. When the hospital tried to X-ray the find, the pictures stayed blank. There was too much silver in the way.

The farmer, Björn Engström, had found coins there before. He had also ploughed up some twisted bits of metal, taken them for old steel wire, and thrown them away.`,
      source: 'https://en.wikipedia.org/wiki/Spillings_Hoard',
    },
  },
  sights: {
    raukar: {
      name: 'The raukar of Fårö',
      icon: '🗿',
      fact: 'This beach was once a coral reef in a warm, shallow sea, more than 400 million years ago, when this land lay south of the equator. The waves have washed the soft stone away. What stands is the hard heart of the reef.',
      more: `A stone like this is called a “rauk”. The great ice ground the land down, the sea rose and fell, and the waves found every crack. The hardest pieces were left over, some of them with a narrow waist and a big head.

Everybody sees something in them. One of the stones here at Langhammars looks, from the right side, like a giant terrier that is waiting for somebody to come back with a stick. Look closely at any wall on Gotland and you may find the corals too.`,
      source: 'https://www.earthmagazine.org/article/travels-geology-gotland-getaway-swedens-tropical-escape-baltic/',
    },
    visby: {
      name: 'The wall of Visby',
      icon: '🏰',
      fact: 'Visby has 3.4 kilometres of medieval wall, with 27 big towers. Most of it does not face the sea, but the island. The rich merchants in town had fallen out with the farmers so badly that in 1288 it came to a civil war.',
      more: `The wall by the sea came first. The one towards the land was built in the 1270s and 1280s, five or six metres high, and later it was made higher still. Farmers who wanted to sell something had to come in through a gate.

Some towers have names: the Butter Box, the Silver Cap, Long Lisa, the Maiden’s Tower. After a Danish king took the town in 1361 Visby slowly became poor, which is sad, but poor towns do not pull things down. So the wall is still there, and so are the old stone houses, the cathedral, and the ruins of the other churches, with roses growing up them.`,
      source: 'https://sv.wikipedia.org/wiki/Visby_ringmur',
    },
    karlso: {
      name: 'The big jump at Stora Karlsö',
      icon: '🐧',
      fact: 'Guillemots lay their eggs on bare ledges, 40 metres above the sea. When a chick is three weeks old it jumps. It cannot fly yet. Its father is waiting at the bottom, and calls.',
      more: `The chicks are made for it. Their bones are still soft and they have a good layer of fat on the belly, so they bounce. They find their own father among hundreds of others by his voice. Then the two swim out to sea together, and for the next weeks he does all the fishing.

The island has thousands of pairs, so for a while in early summer it rains chicks. On Lilla Karlsö, the island next door, researchers counted for a whole season: 426 chicks jumped, and 424 of them were fine.`,
      source: 'https://www.deepseareporter.com/?p=43650',
    },
    churches: {
      name: 'Ninety-two churches',
      icon: '⛪',
      fact: 'Trade made the farmers of Gotland so rich that nearly every parish built a stone church, 92 in all. Then, around 1350, it stopped. “As if the stone masons had left for the day and never returned,” one archaeologist writes.',
      more: `Every white tower on this map is a real one. They were built between the early 1100s and the middle of the 1300s. Then came the plague, a war with Denmark, and traders who took another way. No new churches were built on Gotland after that, and nobody had the money to spoil the old ones.

This is Källunge. Its people had just begun to replace their little church with a huge one, starting with the choir at the back. That is as far as they got. Ever since, it has been a cathedral behind and a village church in front.`,
      source: 'https://en.wikipedia.org/wiki/List_of_medieval_churches_on_Gotland',
    },
  },
})
