import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Kongsberg',
  kind: 'area',
  tagline: 'A town that was built because of an ox, and has a mountain full of holes to show for it.',
  coords: [59.66, 9.65],
  secrets: {
    ox: {
      name: 'An itch worth having',
      icon: '🐂',
      difficulty: 'easy',
      clue: 'Up on the mountain two children are looking after an ox. The ox has an itch.',
      fact: 'The story says that in July 1623 two children, Helga and Jacob, were out with the cattle. Their ox scraped the hillside, and something shone. It was silver. The year after, the king came to look, and founded a town.',
      more: `Their father melted the silver and took it to the town of Skien to sell. He asked for so little that the police arrested him: nobody honest sells silver that cheap.

He could choose between hard labour and telling where it came from. He told.

Historians add, politely, that people had dug for silver here nearly a hundred years earlier, and that somebody had already been sent to look. The ox has kept the honour all the same.`,
      source: 'https://en.wikipedia.org/wiki/Kongsberg_Silver_Mines',
    },
    engine: {
      name: 'The lift where you change all the time',
      icon: '🪜',
      difficulty: 'medium',
      clue: 'In the deep shaft two long poles go up and down, up and down. How do the men on them ever get out?',
      fact: 'From 1881 the miners rode a “Fahrkunst”: two poles with steps, moving in opposite directions. Step across at the right moment, again and again, and you go up. It took 12 to 13 minutes for 300 metres.',
      more: `Before that there were ladders. A man could climb for a good part of the day before he had even started to work.

The machine came from the mines in Germany, like the name, and like much else here. If you forgot to step across, nothing bad happened: you only went down again to where you came from.

It still runs, and visitors to the mine can see it move.`,
      source: 'https://no.wikipedia.org/wiki/Fahrkunst',
    },
    fire: {
      name: 'Mining with matches',
      icon: '🔥',
      difficulty: 'medium',
      clue: 'There is a bonfire burning inside the mountain. That must be a mistake?',
      fact: 'The rock was too hard for hammers, so they lit big fires against it. Hot rock cracks, and then it could be picked loose. Here they went on like this until 1890, the last place in Europe where that is known.',
      more: `A fire burned for a day or so, and the mine filled with smoke. Tunnels made this way are easy to recognise: they are smooth and round, like the inside of an egg.

It took whole forests. Farmers for miles around had to deliver wood and charcoal, whether they liked it or not.

Light was a problem too. In two months of 1744 the works received 16 tonnes of tallow for lamps and candles, much of it carried across the mountains on horses.`,
      source: 'https://no.wikipedia.org/wiki/Fyrsetting',
    },
    glass: {
      name: 'A chandelier in a crate',
      icon: '💎',
      difficulty: 'hidden',
      clue: 'High up in the mountain is a small room that no miner made for silver. Something in the dark in there glitters.',
      fact: 'The church has three great crystal chandeliers, made at a glassworks nearby in the 1700s. The largest is three metres tall. In the [Second World War](war) they were taken down, packed, and hidden in one of the silver mines.',
      more: `The glass came from Nøstetangen, down the road at Hokksund. They were begun in 1759 and hung up in 1771. The arms are twisted glass, with drops in clear, purple and blue.

They were not alone down there. In 1943 a hall was blown out of the rock of the King’s Mine for the papers of the National Archives: two kilometres of shelves.

The papers went home after the war. The hall is still there, and people have parties in it.`,
      source: 'https://no.wikipedia.org/wiki/Kongsberg_kirke',
    },
    bridge: {
      name: 'Small change',
      icon: '🪙',
      difficulty: 'easy',
      clue: 'The bridge over the waterfall has money along its railings. Quite big money.',
      fact: 'The New Bridge is decorated with large copies of coins that were struck in the town. The originals have paid for bread, taxes and wars. These have never bought anything, and are the only ones you cannot lose.',
      more: `The coins were put up in 2006. Under them the river Numedalslågen falls through the middle of town, over a waterfall that once drove hammers and saws.

On the west side is the old town, where the miners and their masters lived. On the east side is the new one, with the railway and the shops.`,
      source: 'https://www.lokalhistoriewiki.no/wiki/Nybrua_(Kongsberg)',
    },
  },
  sights: {
    mine: {
      name: 'The King’s Mine',
      icon: '🚂',
      fact: 'A small train takes you 2.3 kilometres straight into the mountain. There were more than 300 shafts here and about 1,000 kilometres of tunnels. In 335 years they gave at least 1,300 tonnes of silver.',
      more: `The bottom is 1,070 metres down, which is 560 metres below the sea. The train stops well above that. Bring a jacket: it is about 6 degrees in there, summer and winter.

In the 1770s more than 4,000 people worked for the mines, and Kongsberg was Norway’s second largest town. Only Bergen was bigger. The bosses came from Germany, and the town had German words, German uniforms and sermons in German.

The work was hard and dangerous, and around 1800 one worker in ten was a boy under fifteen. But if you were ill, you were still paid, and there was a doctor and a pension. That was almost unheard of at the time.

The last shift went home in 1957.`,
      source: 'https://no.wikipedia.org/wiki/Kongsberg_Sølvverk',
    },
    church: {
      name: 'Kongsberg Church',
      icon: '⛪',
      fact: 'Plain brick outside, all gold and marble inside, and most of the marble is painted wood. It was opened in 1761 with 2,400 seats. No church in Norway has more.',
      more: `Altar, pulpit and organ sit on top of each other on one wall, so that everybody could look the right way. Opposite is the king’s own box, a little higher than the priest.

Below the king sat the director of the mines, then the officers, and so on downwards. From the cheapest places you could not see the priest at all.

It took 21 years to build. These days the fire rules say 1,100 people at a time.

The organ by Gottfried Heinrich Gloger is from 1765. It was silent for years, came home from repair in 2001, and has its own festival every January.`,
      source: 'https://no.wikipedia.org/wiki/Kongsberg_kirke',
    },
    mint: {
      name: 'The Royal Mint',
      icon: '👑',
      fact: 'In 1686 the king moved the mint from Oslo to Kongsberg, to be closer to the silver. Norway’s coins have been struck here ever since, with a break of two years. Look for its tiny mark: a hammer and a chisel, crossed.',
      more: `The king was a long way off, in Copenhagen, and always needed money for his next war with Sweden. A good part of those wars was paid for with silver from this mountain.

The mint was sold to private owners in 2003. There are fewer coins to make now. Norwegians pay by card or phone, even for a bun at the school fair.`,
      source: 'https://snl.no/Den_Kongelige_Mynt',
    },
    monograms: {
      name: 'The Crowns in Håvet',
      icon: '👑',
      fact: 'When a king visits, his initials are carved into this rock face, with a crown on top. King Frederik IV started it in 1704, and added the kings who had been here before him. The latest is [Harald V](harald5), from 1995.',
      more: `Say “haw-veh”. The first in the row is [Christian IV](christian4), who came in 1624 to see the silver.

There is one queen, Sophie Magdalene, who came with Christian VI in 1733. That king also saw how bad the old church was. The big new one is his.

Under the crowns is a poem from the time. It says, more or less: this was a wild place with wild animals, and now it is God’s treasure chamber, Norway blooms, and the king has an income.`,
      source: 'https://no.wikipedia.org/wiki/Kronene_i_Håvet',
    },
    ruud: {
      name: 'The Ruud brothers',
      icon: '🎿',
      fact: 'Three brothers from Kongsberg ruled ski jumping in the 1930s. Birger Ruud won the Olympics in 1932 and 1936. In 1948 he came along as assistant coach, jumped after all, and took silver. He was 36.',
      more: `Birger, Sigmund and Asbjørn were all world champions. Sigmund and Jacob Tullin Thams invented a new way to fly: bent at the hips, arms out in front like a superhero, and sometimes flapping them like a bird. It looked odd and went far. Until the 1950s this “Kongsberg style” was how you did it.

During the war there were secret jumping contests that the occupiers had not allowed. After one of them Birger and Asbjørn were arrested and put in a prison camp.

Birger stands in bronze in the town, and there is a museum full of skis and cups.`,
      source: 'https://snl.no/Asbjørn_Ruud',
    },
  },
})
