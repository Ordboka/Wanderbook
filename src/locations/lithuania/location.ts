import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Lithuania',
  kind: 'country',
  within: 'europe',
  code: 'LT',
  border: 'Lietuvos\nRespublika',
  tagline: 'Flat, green and easy to underestimate. It has sand dunes, brick castles, pink soup, and a second religion that is played with a ball.',
  coords: [55.0, 23.9],
  secrets: {
    hoops: {
      name: 'The team in tie-dye',
      icon: '🏀',
      difficulty: 'easy',
      clue: 'Just south-west of Kaunas somebody is bouncing a ball. Somebody usually is.',
      fact: 'In 1992 newly free Lithuania had a basketball team good enough for the Olympics and no money to send it. An American rock band, the Grateful Dead, helped out, and sent shirts in the national colours. The team won bronze.',
      more: `The shirts were tie-dyed in yellow, green and red, and had a skeleton on them, dunking. In the match for third place Lithuania met the team of the former Soviet Union, the country that its best players had won gold for four years before. It ended 82–78.

Šarūnas Marčiulionis had gone round looking for money himself, and scored 29 points. Arvydas Sabonis, who was 2.21 metres tall, scored 27.

People here call basketball the second religion. In a country with fewer than three million people you are never far from a hoop.`,
      source: 'https://www.snopes.com/fact-check/grateful-dead-lithuania-basketball/',
    },
    soup: {
      name: 'It is meant to be that colour',
      icon: '🥣',
      difficulty: 'medium',
      clue: 'In the lake country north of Vilnius somebody has set the table. The bowl is rather large, and what is in it looks like paint.',
      fact: 'Šaltibarščiai is a cold soup of beetroot and kefir, a sour milk drink. It has cucumber, dill and egg in it, and it is bright pink. Hot potatoes come on a plate of their own. Vilnius holds a festival for it.',
      more: `The beetroot is dark red and the kefir is white. Stir, and you get a pink that you would not expect to find in food.

It is for hot days, when nobody wants to stand by a stove. The potatoes are not for putting in the soup. You take a spoonful of something cold and then a bite of something hot, and argue about whether that is how your grandmother did it.

At the Pink Soup Fest people dress in pink from head to toe, and some of them come down a long pink slide.`,
      source: 'https://www.govilnius.lt/vilnius-turns-pink-for-three-days',
    },
    amber: {
      name: 'A palace in very small pieces',
      icon: '🟠',
      difficulty: 'medium',
      clue: 'On the beach at Palanga something golden is lying in the sand. More of it comes with every storm.',
      fact: 'Amber is resin from trees that died over 40 million years ago. After a storm it washes up on this beach. People here know why: the sea goddess Jūratė had a palace of amber, until she fell in love with a fisherman and Thunder smashed it.',
      more: `The fisherman was Kastytis. The god of thunder, Perkūnas, did not think much of him, or of goddesses who marry beneath them. The story was written down in the 1800s, and poets have not left it alone since.

Sometimes there is somebody inside. The resin was sticky, and an insect that sat down in it stayed. The Amber Museum in Palanga has about 28,000 pieces, and in more than half of them there is an insect, a spider or a bit of a plant.

Its biggest treasure is the Sun Stone, which weighs three and a half kilos. It has been stolen twice, and has come back twice.`,
      source: 'https://en.wikipedia.org/wiki/Palanga_Amber_Museum',
    },
    books: {
      name: 'What was in the cheese',
      icon: '📚',
      difficulty: 'hidden',
      clue: 'In the south-west a stream once had an empire on each side. An old woman wants to cross with her basket.',
      fact: 'From 1864 to 1904 Russia, which ruled here, banned Lithuanian books in Latin letters. So people smuggled them in from Prussia, on their backs, by night, past the guards, or hidden in sacks of cheese, eggs and bread.',
      more: `They were called “knygnešiai”, book carriers. There were three lines of guards to get past, so they liked fog, snowstorms and the middle of the night. Some women dressed as beggars. Whoever was caught could be sent to Siberia.

Towards the end 30,000 to 40,000 books came over every year, and about a third of them were seized. They were prayer books, calendars and primers, and children learnt to read from them in secret schools at home.

The ban did the opposite of what it was meant to do. In 1904 Russia gave up. The Day of the Book Smugglers is 16 March, the birthday of one of the busiest, Jurgis Bielinis.`,
      source: 'https://en.wikipedia.org/wiki/Lithuanian_book_smugglers',
    },
    masks: {
      name: 'Winter, get out of the yard',
      icon: '👺',
      difficulty: 'easy',
      clue: 'In the north-west, by the lake of Plateliai, a goat and a bear are dancing round a woman made of straw.',
      fact: 'Užgavėnės comes seven weeks before Easter. People put on carved wooden masks, eat a great many pancakes and burn a big straw woman called Morė, who is winter. They shout: “Winter, winter, get out of the yard!”',
      more: `The masks are devils, witches, goats and bears, and the uglier the better. Behind one you may be as rude to your neighbours as you like, and they have to give you pancakes for it.

There is a fight, too. Lašininis is fat, has been eating bacon all winter, and does not want it to end. Kanapinis is as thin as somebody who lives on hemp seed, because Lent is coming. Kanapinis always wins.

The mask carvers around Plateliai are known all over the country, and in the old stable of the manor hundreds of their masks look at you from the walls.`,
      source: 'https://en.wikipedia.org/wiki/U%C5%BEgav%C4%97n%C4%97s',
    },
    oak: {
      name: 'The oldest inhabitant',
      icon: '🌳',
      difficulty: 'medium',
      clue: 'In the far north-east somebody very old is leaning on crutches.',
      fact: 'The oak at Stelmužė is at least 1,500 years old, one of the oldest in Europe. It is older than Lithuania, older than the word “Lithuania”, and thirteen metres round at its widest. Its branches are propped up now.',
      more: `Nobody can say exactly how old it is. To know that you would have to count the rings, and the middle of the trunk, where the first ones were, is gone. Some people think 2,000 years.

When it was an acorn there was still an emperor in Rome, or there had just been one. By the time that anybody first wrote down the name of Lithuania, in 1009, it was already a very old tree.

The people who lived here before the priests came held oaks to be holy. This one is a natural monument and has a fence, supports and visitors.`,
      source: 'https://en.wikipedia.org/wiki/Stelmu%C5%BE%C4%97_Oak',
    },
  },
  sights: {
    trakai: {
      name: 'The castle in the lake',
      icon: '🏰',
      sign: 'M2 21v-8h1V9l2.5-5L8 9v4h1V6l3-5 3 5v7h1V9l2.5-5L21 9v4h1v8h-8v-3a2 2 0 0 0-4 0v3z',
      fact: 'Trakai Island Castle was finished around 1409 for Vytautas, a grand duke with one of the largest countries in Europe. Then it fell apart. Most of what you see was built in the 1950s and 60s, brick by brick.',
      more: `Vytautas and his father Kęstutis built it on an island in Lake Galvė, with a tower 35 metres tall. It was made for war and became a summer house instead. After the wars of the 1600s nobody mended it, and for centuries people rowed past a romantic heap of bricks. Then it was put back together. In some places you can see where the old wall stops and the new one starts.

Around 1397 Vytautas brought families from the Crimea to guard him: the [Karaims](karaims). They still live here, in wooden houses with three windows towards the street. One is for God, people say, one is for Vytautas, and one is for whoever lives there.`,
      source: 'https://en.wikipedia.org/wiki/Trakai_Island_Castle',
    },
    vilnius: {
      name: 'The iron wolf of Vilnius',
      icon: '🐺',
      sign: 'M20 2l-1 4 1 3-3 3-1 4 1 5h-3l-1-6H8l-2 2 1 4H4l-1-5 1-4-2-4 3 2h7l3-4 2-1z',
      fact: 'Grand Duke Gediminas fell asleep here after a hunt. He dreamt of an iron wolf on the hill, howling like a hundred wolves. That is a city, his priest explained: strong as iron, and the world will hear of it. So he built one.',
      more: `That is the legend. The city shows up in writing in 1323, in letters from the same Gediminas, inviting merchants and craftsmen from all over Europe to move in. The priest was called Lizdeika, and the city got its name from the little river Vilnia.

The brick tower on the hill is what is left of the upper castle. Below it stands the cathedral, white as a temple, with its bell tower beside it. Behind them is the old town, 350 hectares of it, and very fond of church towers.`,
      source: 'https://en.wikipedia.org/wiki/Iron_Wolf_(character)',
    },
    crosses: {
      name: 'The Hill of Crosses',
      icon: '✝️',
      sign: 'M10.8 1h2.4v4H17v2.4h-3.8V16h-2.4V7.4H7V5h3.8zM4 7h1.6v2.4H8V11H5.6v6H4v-6H1.6V9.4H4zM18.4 9H20v2.4h2.4V13H20v5h-1.6v-5H16v-1.6h2.4zM1 22q4-6 11-6t11 6z',
      fact: 'More than 100,000 crosses stand on this little hill near Šiauliai. The Soviet authorities levelled it with bulldozers three times. Each time people came back in the night, past the guards, and put up new ones.',
      more: `The first are thought to have been put up after an uprising against Russia in 1831. Families whose sons had not come home had no grave to go to, so they brought a cross here.

It was never a cemetery, and it belongs to nobody in particular. Under Soviet rule carrying a cross here was a quiet way of saying no. Today people bring them for a wedding, for a child, for somebody who is ill, or to say thank you. There are so many that nobody has counted them properly for years.

Carving crosses is an old craft in Lithuania. Many have a little roof, or rays around the middle like a sun. UNESCO has it on its list of things that the world should not forget how to do.`,
      source: 'https://en.wikipedia.org/wiki/Hill_of_Crosses',
    },
    dunes: {
      name: 'The dune that ate a village',
      icon: '🏜️',
      sign: 'M1 21q5-1 8-7t6-7q3 1 4 6t4 8zM3 12V8.5L6 6l3 2.5V11l-2 1.5zM18 6a2.2 2.2 0 1 1 4.4 0A2.2 2.2 0 1 1 18 6z',
      fact: 'The Curonian Spit is 98 kilometres of sand between a lagoon and the sea. People cut down the forest, and the sand began to walk. It buried whole villages. Nida had to pack up and move out of its way in the 1730s.',
      more: `The dunes are among the highest in Europe that still move: some reach 60 metres. In 1825 people began to plant trees and grass to hold them. The forest you see on the spit is theirs. A few great dunes were left bare, and the wind still carries sand off them into the lagoon.

The black and white thing on the pole is a weathervane. From 1844 every fishing boat had to fly one, so that an inspector could see from far away which village it came from. In the long winters the fishermen began to carve houses, trees and small people on them.

The northern half of the spit is Lithuanian and the southern half is Russian.`,
      source: 'https://en.wikipedia.org/wiki/Curonian_Spit',
    },
    balticway: {
      name: 'Two million people, hand in hand',
      icon: '🤝',
      sign: 'M3 5a2 2 0 1 1 4 0 2 2 0 1 1-4 0zM10 5a2 2 0 1 1 4 0 2 2 0 1 1-4 0zM17 5a2 2 0 1 1 4 0 2 2 0 1 1-4 0zM3.5 8h3l2 3.5L10.5 8h3l2 3.5L17.5 8h3l2.5 5-1.5.8-1.2-2.3V21h-2.6v-8.5L15.5 15l-2.2-2.5V21h-2.6v-8.5L8.5 15l-2.2-2.5V21H3.7v-9.5l-1.2 2.3L1 13z',
      fact: 'On 23 August 1989, at seven in the evening, about two million people held hands. The chain was 675 kilometres long, along this road and on through Latvia to Estonia. They were telling the Soviet Union that they wanted to leave.',
      more: `It is called the Baltic Way. It was fifty years to the day since Hitler and Stalin had secretly divided this part of the world between them.

It had to be organised without mobile phones. Every town was given a stretch of road, free buses took people there, and the radio told them when to take each other’s hands. So many came that the roads filled up with cars.

It lasted fifteen minutes. In March of the next year Lithuania declared itself independent, the first Soviet republic to do so. This is the part of the road between Ukmergė and Panevėžys.`,
      source: 'https://en.wikipedia.org/wiki/Baltic_Way',
    },
  },
  topics: {
    karaims: {
      name: 'The Karaims',
      when: 'In Trakai since about 1397',
      text: 'A small people from the Crimea with a language related to Turkish and a religion that follows the Hebrew Bible. Grand Duke Vytautas settled some hundreds of families in Trakai as his guards. Only a few hundred Karaims are left in Lithuania, but nearly everybody who visits Trakai eats what they brought: kibinai, half-moon pasties with meat inside, eaten with your fingers.',
      source: 'https://en.wikipedia.org/wiki/Trakai',
    },
  },
})
