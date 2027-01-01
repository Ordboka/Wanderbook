import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'St. Hanshaugen',
  kind: 'area',
  tagline: 'A hill named after a party, a church with a dragon in the cellar, and a street where nothing is straight.',
  coords: [59.9273, 10.7414],
  pin: [-2.3, -4.1, 0.35],
  secrets: {
    weather: {
      name: 'The forecast is a triangle',
      icon: '🔺',
      difficulty: 'easy',
      clue: 'Something is dangling from the tower on top of the hill. It is not laundry.',
      fact: 'The keeper of the water reservoir lived up here, and hung the weather forecast from his tower every day. A triangle meant fine weather, a square meant rain. Both together meant that it could not make up its mind.',
      more: `The reservoir was built between 1872 and 1875 on the highest spot, 83 metres above the sea. Water ran here from the lakes in the forest, and down again to the kitchens of the west side.

Somebody had to watch it, so the keeper got a house with a tower on top of the hill. Since everybody in town could see the tower, it was a good place for a message. The house is still here, and there is a shallow pool where the reservoir lies.`,
      source: 'https://lokalhistoriewiki.no/wiki/St._Hanshaugen_(park)',
    },
    norheim: {
      name: 'The trees trembled',
      icon: '⛷️',
      difficulty: 'medium',
      clue: 'A man with a beard and very long skis is waiting on a green hillside. Give him some snow.',
      fact: 'In 1868 Sondre Norheim walked for three days from Telemark to a ski race over this hill. He was 42, and he won. People said that the trees shook when he jumped.',
      more: `Norheim was a poor tenant farmer who built his own skis. His bindings held the heel as well as the toe, so he could jump and swing without losing them. The capital had never seen anything like it.

The course went over St. Hanshaugen and past the old church, with jumps on the way. First prize was ten “spesiedaler”, the big silver coins of the time.

A soft turn with one ski in front of the other is still called a Telemark, after the valleys he came from. The sharper one was named after this city, which was then called [Christiania](kristiania).`,
      source: 'https://lokalhistoriewiki.no/wiki/Sondre_Norheim',
    },
    dragon: {
      name: 'What the church stands on',
      icon: '🐉',
      difficulty: 'medium',
      clue: 'There is a hole in the rock below the old church. It is smoking, and it blinks.',
      fact: 'Legend says that the church rests on four pillars of gold. Between them lies a pond with golden ducks and a treasure, and a dragon keeps watch. If you smell sulphur, it is only the dragon, asleep.',
      more: `There is something real underneath the story. The rock beside the church is full of old silver mines, and one of them may be the mine that is mentioned in a chronicle from the 1170s. It had already been given up by then.

Dark tunnels, silver, and perhaps some bad air coming up from below: a dragon was not such a wild guess.`,
      source: 'https://no.wikipedia.org/wiki/Akersberg_gruve',
    },
    mine: {
      name: 'Liquid silver',
      icon: '🍺',
      difficulty: 'hidden',
      clue: 'Just east of the church, a small wooden door leads straight into the hill.',
      fact: 'For centuries miners looked for silver in this hill, and mostly found water. In 1581 they drained a shaft down to some 40 metres, and still found nothing worth digging for. In the 1840s a brewery dug its cellars into the same hill, and filled them with beer.',
      more: `The brewer Ytteborg needed a cold place. Bavarian beer, the new fashion, has to ferment slowly at a low temperature, and refrigerators had not been invented. The inside of a hill was perfect. King Oscar I came to the opening.

Two spiral staircases led down to the beer halls, and lifts carried the barrels. In the [Second World War](war) the halls were used to store vegetables. They are still down there, behind a closed entrance.`,
      source: 'https://lokalhistoriewiki.no/wiki/Akersberget_gruver',
    },
    horse: {
      name: 'A word from the horse',
      icon: '🐴',
      difficulty: 'easy',
      clue: 'In Damstredet, the crooked little street beside the cemetery, somebody brown is pulling far too much. There will be a complaint.',
      fact: 'Veslebrunen, “Little Brown”, was the horse of the poet [Henrik Wergeland](wergeland), who lived by this street from 1839 to 1841. Wergeland was an early defender of animals, and wrote a poem in which the horse gives a speech to humankind.',
      more: `Horses pulled everything in those days: firewood, beer, bricks. The streets here are steep, and many drivers used the whip. In another poem Wergeland asks them to unhitch the horse where the hill is too steep.

A sign on the house still tells you that Veslebrunen had his stable in the back yard. In our version he gets a lift. He has earned it.`,
      source: 'https://lokalhistoriewiki.no/wiki/Damstredet_(Oslo)',
    },
    bear: {
      name: 'Hold on to your hat',
      icon: '🐻',
      difficulty: 'easy',
      clue: 'The residents outside the log cabin are not from around here.',
      fact: 'In the early 1900s this park was also a small zoo, with bears, foxes, monkeys and peacocks. The restaurant nearby was built in dragon style, with carved beasts on the roof. A log cabin in the park is still called Bjørnehuset, “the bear house”.',
      more: `The restaurant, Hasselbakken, opened in 1891 and was one of the big attractions in town, until it burned down in 1936. The animal shows came to an end as well.

Nobody would keep a bear in a city park today. The wildlife now is mostly ducks, dogs and students.`,
      source: 'https://www.oslo.kommune.no/natur-kultur-og-fritid/tur-og-friluftsliv/parker-og-lekeplasser/st-hanshaugen/',
    },
    potato: {
      name: 'The potato plot',
      icon: '🥔',
      difficulty: 'hidden',
      clue: 'In the vegetable garden, one plant is a good deal bigger than the others. Would you give it a pull?',
      fact: 'Food was short during the First World War, so from 1915 people were allowed to grow their own next to Telthusbakken. The place was simply called “the potato plot”. It is Oslo’s oldest allotment garden, and still in use.',
      more: `There are 60 plots in the middle of the city, and about 180 people in the queue. In a good year four plots become free. In a bad year, one. So people hold on to their potatoes.

In 1989 the power company wanted to build an electrical station here. The gardeners protested, and it was built somewhere else.

Potatoes are serious business in Norway. For generations, dinner without them hardly counted as dinner. The one you just met is, admittedly, larger than average.`,
      source: 'https://lokalhistoriewiki.no/wiki/Egebergløkka_parsellhage',
    },
    candles: {
      name: 'A light for everyone',
      icon: '🕯️',
      difficulty: 'medium',
      clue: 'After dark, somebody with a lantern waits at the cemetery gate.',
      fact: 'On the afternoon of Christmas Eve, many Norwegians visit the graves of their family and light a candle there. By evening the snow is glowing. Then everybody goes home to dinner.',
      more: `Nobody has to do it, and nobody makes a speech. Many people light a candle around All Saints’ Day in the autumn too.

At this time of year the sun sets in Oslo a little after three in the afternoon, so there is plenty of dark to light up.`,
      source: 'https://snl.no/julaften',
    },
    asbjornsen: {
      name: 'Trolls and starfish',
      icon: '⭐',
      difficulty: 'medium',
      clue: 'On the western slope a man of bronze is taking notes. Something in the bushes would like a word.',
      fact: '[Peter Christen Asbjørnsen](moe) wrote down Norway’s fairy tales, trolls and all. He was a zoologist too. In 1853 he hauled an unknown starfish with eleven arms out of the deep [Hardangerfjord](hardangerfjord), and named it Brisinga, after a necklace in the old Norse myths.',
      more: `The necklace belonged to Freya, the goddess of love. In the myths Loki the trickster stole it and hid it at the bottom of the sea. Asbjørnsen found his starfish 380 metres down, so the name fits.

He is better known for the fairy tales he collected with his friend Jørgen Moe. They wrote them down in words that sounded Norwegian, at a time when books here still sounded Danish.

Fairy tales did not pay the rent, so he was also a forester, and head of the state’s search for good peat. The statue, by Brynjulf Bergslien, came in 1891, six years after he died.`,
      source: 'https://snl.no/Peter_Christen_Asbj%C3%B8rnsen',
    },
  },
  sights: {
    haugen: {
      name: 'The midsummer hill',
      icon: '🔥',
      fact: 'St. Hanshaugen means “Midsummer Hill”. In the 1800s people dragged old boats and tar barrels up here and set fire to them on [Sankthans](sankthans), the night of 23 June. It was a wild party, with plenty of drink and a few fights.',
      more: `Before that it was a bare rock outside the town. Horses grazed here, and were buried here, and one of its names was Mærrahaugen, “the mare’s hill”.

A bank manager, Fritz Heinrich Frølich, thought that working people needed somewhere green and quiet to go. The town began to plant trees, more than a thousand of them in the 1860s, and the rock became the first park that the city itself owned.

People still come up here on warm evenings, with a blanket and a small disposable grill. The fires are smaller now.`,
      source: 'https://lokalhistoriewiki.no/wiki/St._Hanshaugen_(park)',
      at: [-2.4, -8.7, 4.1],
      size: [1.7, 1.7],
    },
    church: {
      name: 'Gamle Aker church',
      icon: '⛪',
      fact: 'The oldest building in Oslo, from the 1100s, and still a working church. In 1703 lightning burned out everything but the walls. For more than a hundred years after 1723 it was private property: a stone shell with an owner.',
      more: `By the middle of the 1800s there were plans to tear it down. Instead the local council took it over in 1849, and in 1861 it was repaired and got the short, square tower you see now. The inside was not properly finished until 1955.

The walls are thick and plain, with small windows. The city has moved, burned, changed its name and changed it back, and the church has sat on its hill through all of it.`,
      source: 'https://lokalhistoriewiki.no/wiki/Gamle_Aker_kirke',
      at: [4.3, 1.2, 4.2],
      size: [3.2, 1.8],
    },
    street: {
      name: 'Telthusbakken and Damstredet',
      icon: '🏘️',
      fact: 'In town, houses had to be built of brick, and that was expensive. So people without money built small wooden ones on the steep slopes outside it. The poor suburb of around 1800 now has two of the prettiest streets in Oslo.',
      more: `Telthusbakken runs from the church down towards the river, past the allotment gardens. Damstredet is a few minutes further south, beside the cemetery.

The hill was too steep to be good for much else. People looked for a spot that nobody seemed to own, and put up a house. Papers for the plots came later, around 1815.

It was no idyll. The homes were cramped and people were poor, and the cholera of 1833 hit this part of town very hard.

“Telthus” was a military storehouse that once stood by the church, and “dam” is a pond. The storehouse is gone. The pond was filled in around 1850, but has since been made again. [Edvard Munch](munch) painted the street and the church when he was a boy of about 13. Please walk softly: people live here.`,
      source: 'https://norskfolkemuseum.no/en/the-suburbs',
      at: [4, 5.1, 2.4],
      size: [2.8, 1.1],
    },
    graves: {
      name: 'Vår Frelsers gravlund',
      icon: '🌿',
      fact: 'The cemetery of Our Saviour, from 1808. [Ibsen](ibsen), [Bjørnson](bjornson) and [Munch](munch) lie a few steps from each other. On the morning of [17 May](may17), the national day, people bring flowers to [Henrik Wergeland](wergeland).',
      more: `Among them are Oslo’s Jews. The constitution of 1814 was a proud document with an ugly line in it: Jews were not allowed into Norway. Wergeland fought against it with poems and petitions. He died in 1845, and the ban was lifted in 1851. The monument on his grave was a gift from Jews in Sweden, and the community in Oslo still comes to thank him.

There is a hammer on [Ibsen’s](ibsen) tall stone. It comes from a poem he wrote as a young man, about a miner who digs deeper and deeper in search of answers.

The place is green and quiet, and people walk, read and rest here.`,
      source: 'https://en.wikipedia.org/wiki/Cemetery_of_Our_Saviour',
      at: [-0.4, 7.6, 1.6],
      size: [2.6, 3.4],
    },
    pond: {
      name: 'Svanedammen',
      icon: '🦢',
      fact: 'The swan pond, fed by a man-made brook that runs down the hill. When it is cold enough the pond is turned into a skating rink, and the birds have to make other plans.',
      source: 'https://www.oslo.kommune.no/natur-kultur-og-fritid/tur-og-friluftsliv/parker-og-lekeplasser/st-hanshaugen/',
      at: [-5.7, -1.6, 0.9],
      size: [3, 2.3],
    },
    bislett: {
      name: 'Bislett stadium',
      icon: '🏃',
      fact: 'A running track in summer and, until 1988, a skating rink in winter. Few places are faster: athletes have set 61 world records here, and skaters 14. In 2021 [Karsten Warholm](warholm) ran the 400 metres hurdles in 46.70 seconds.',
      more: `A brickworks sold the plot to the city in 1898, and the big stadium opened in 1922. The Winter Olympics of 1952 were opened and closed here, and the Norwegian Hjalmar Andersen won three golds on the ice.

Every summer some of the best runners in the world come for one evening, the Bislett Games. The old stadium was pulled down in 2004, and the new one was ready a year later.

Under the seats there is an indoor running track, 546 metres round. In an Oslo winter that is where the sensible joggers are.`,
      source: 'https://snl.no/Bislett_stadion',
      at: [-13.7, -1.8, 2], size: [3.2, 4],
    },
  },
  topics: {
    warholm: {
      name: 'Karsten Warholm',
      when: 'Hurdler, born 1996',
      text: 'He comes from Ulsteinvik, a small town on an island on the west coast. The record he broke at Bislett was from 1992, set before he was born. A month later he won the Olympic final in Tokyo in 45.94 seconds, and took another three quarters of a second off it.',
      source: 'https://en.wikipedia.org/wiki/Karsten_Warholm',
    },
    wergeland: {
      name: 'Henrik Wergeland',
      when: 'Poet, 1808–1845',
      text: 'Norway’s national poet, with a temper. He wrote about freedom, flowers and the stars, opened libraries for working people and fought for the right of Jews to enter the country. In 1833 he gave the first public speech in the capital on 17 May, the day of the constitution, and helped make it a national day. The big parade of children came later: [Bjørnson](bjornson) was among those who started it in 1870. Wergeland died at 37, and wrote until the very end.',
      source: 'https://en.wikipedia.org/wiki/Henrik_Wergeland',
    },
    sankthans: {
      name: 'Sankthans',
      when: 'Midsummer’s Eve, 23 June',
      text: 'The night before the feast of St John the Baptist, “Sankt Hans” in Norwegian. It comes just after the longest day of the year, when the sky over Oslo hardly gets dark. All along the coast people light bonfires by the water, grill sausages and stay up late. The feast is Christian, and also called “jonsok”.',
      source: 'https://snl.no/sankthans',
    },
  },
})
