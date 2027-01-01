import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Sogn',
  kind: 'city',
  tagline: 'The far end of the longest fjord. Steep walls, black churches and very old cheese.',
  coords: [61.05, 7.3],
  was: ['norway/sogn'],
  secrets: {
    huldra: {
      name: 'Mind the tail',
      icon: '💃',
      difficulty: 'easy',
      clue: 'Somebody in red is dancing by the waterfall. Has she got something behind her back?',
      fact: 'In summer the [Flåm](flam) train stops at the waterfall Kjosfossen, and a woman in red dances out of the spray. She is a [huldra](huldra), a creature of the forest. She is also, very often, a student from the Norwegian Ballet School.',
      more: `The train stops for about five minutes, just long enough to get wet. There is no road to this platform: only the train comes here.

In the stories, a huldra is beautiful from the front and best left alone. People who follow her into the mountain may not find the way out. Travellers on the Flåm railway are therefore asked to get back on the train.`,
      source: 'https://en.wikipedia.org/wiki/Kjosfossen',
    },
    goats: {
      name: 'Five each',
      icon: '🐐',
      difficulty: 'easy',
      clue: 'In Undredal you are never quite alone. Try turning round quickly.',
      fact: 'The village of Undredal has about 100 people and about 500 goats. That makes five each. They are the reason the village is known for its cheese, both white and [brown](brunost).',
      more: `Undredal sits on a small patch of flat land between the mountain and the fjord. In the steep hills above, a goat is a more practical animal than a cow.

The little white church counts as one of the smallest in the Nordic countries still in use, with around 40 seats. Behind its painted boards is a [stave church](stavechurch), and a date carved inside can be read as 1147. It can also be read as 1447, so the church keeps its age to itself. If all the villagers came at once, more than half would have to stand. If the goats came too, it would be a different sort of service.`,
      source: 'https://en.wikipedia.org/wiki/Undredal',
    },
    books: {
      name: 'Just the one book',
      icon: '📚',
      difficulty: 'easy',
      clue: 'A shop with no walls and no shopkeeper, only shelves and a money box.',
      fact: 'Fjærland is a book town: a small village with about 150,000 second-hand books, sold from old stables, a former bank and a ferry waiting room. Some shelves stand outdoors with nobody watching. You take a book and leave the money in a box.',
      more: `Put side by side, the books would reach for about four kilometres. The idea of filling a quiet village with old books began in Hay-on-Wye in Wales. Fjærland followed in 1995.

The shops are open in the summer half of the year. The village lies right beneath an arm of [Jostedalsbreen](jostedalsbreen), so there is plenty of weather to read in.`,
      source: 'https://www.visitnorway.com/things-to-do/art-culture/literature/book-towns',
    },
    cheese: {
      name: 'A cheese that needs brushing',
      icon: '🧀',
      difficulty: 'medium',
      clue: 'Something at the dairy in Vik is growing a beard.',
      fact: 'Gamalost means “old cheese”. It is brown, crumbly and strong, with only about 1 per cent fat. While it ripens it grows a coat of long, soft mould, and workers brush it down by hand so that the flavour works its way in.',
      more: `This type of cheese is said to go back to the Vikings. It needed no costly ingredients, kept for a long time and used the skimmed milk left over when the cream had become butter. The cream was sold. The family ate this.

Most farms in western Norway once made their own. Now only one dairy does, here in Vik, and the name is protected in the same way as Champagne. Around Whitsun each year Vik holds a festival in its honour. Beginners are advised to start with a thin slice, butter and something sweet on top.`,
      source: 'https://en.wikipedia.org/wiki/Gamalost',
    },
    salmon: {
      name: 'Who is catching whom?',
      icon: '🎣',
      difficulty: 'medium',
      clue: 'A gentleman in tweed has found the biggest fish in Lærdal. So far, the fish is winning.',
      fact: 'In the 1800s rich Englishmen began to travel to Lærdal for one thing: salmon, which could weigh up to 25 kilos. Norwegians called them “salmon lords”. The river is still known as the queen of salmon rivers.',
      more: `The lords rented stretches of river for the summer and hired local people as guides, cooks and rowers. To farmers who caught salmon for dinner, it was a surprise that anybody would pay to do it slowly, with a thin stick.

It was good business, though. Many of the grand wooden hotels in western Norway were built for travellers like these.

In the 1990s a tiny parasite got into the river and nearly wiped out the salmon. It took 20 years to get rid of it, and the river was declared healthy in 2017. There are still few salmon, and since 2020 the fishing has been closed for long periods.`,
      source: 'https://no.wikipedia.org/wiki/L%C3%A6rdalselva',
    },
    chair: {
      name: 'Half an hour in a chair',
      icon: '🪑',
      difficulty: 'hidden',
      clue: 'An ordinary chair on the lawn in Balestrand. Its secret is written underneath.',
      fact: 'Kviknes Hotel in Balestrand owns a chair with a note under the seat. The German emperor [Wilhelm II](kaiser) sat in it on 25 July 1914, from about 5 to 5.30 in the afternoon. Then he hurried home. A few days later the First World War began.',
      more: `The emperor spent nearly every summer from 1889 in the Norwegian fjords. He came on his white yacht, Hohenzollern, and liked to visit the painter Hans Dahl, who had a villa by the water in Balestrand. That is where he was sitting that afternoon.

Austria and Serbia were close to war, and Germany was Austria’s ally. He sailed for Kiel, and home. He had been a guest here for 25 years, and never came back.`,
      source: 'https://no.wikipedia.org/wiki/Kviknes_Hotel',
    },
    english: {
      name: 'A church for Margaret',
      icon: '👑',
      difficulty: 'medium',
      clue: 'The small brown church in Balestrand speaks English. It may also remind you of a film.',
      fact: 'Margaret Green, a vicar’s daughter from England, climbed mountains here, married a hotel owner in 1890 and died four years later. She had dreamt of an English church, so he built one. It is said to have inspired the chapel in Disney’s “Frozen”.',
      more: `Her husband was Knut Kvikne, of the family at the big white hotel. The church, St Olaf’s, was finished in 1897. It was built in wood with dragons’ heads, like a [stave church](stavechurch), but the services inside belong to the Church of England.

They still do. In summer there is a service in English every Sunday, held by visiting clergy. They are not paid for it, but the hotel gives them a bed and their meals, which is not the worst of arrangements.`,
      source: 'https://en.wikipedia.org/wiki/St._Olaf%27s_Church,_Balestrand',
    },
    runes: {
      name: 'Tor was here',
      icon: '🌙',
      difficulty: 'hidden',
      clue: 'A lantern by the wall of the black church. After dark, somebody comes by with a knife and a complaint.',
      fact: 'In the Middle Ages a man called Tor passed Borgund church on the evening before St Olav’s feast in July. He cut his name in the wood in [runes](runes), and added that the [norns](norns) had given him a great deal of trouble.',
      more: `The words go something like this: “Tor wrote these runes on the eve of St Olav’s mass, as he travelled past here. The norns did both good and evil. Great toil they created for me.”

Tor stood at a Christian church, before the feast of a Christian [saint](olav), and blamed three women from the old religion. By then Norway had been Christian for generations, but nobody had told his bad luck. We do not know what had happened to him. It may just have been the road.`,
      source: 'https://en.wikipedia.org/wiki/Runic_inscription_N_351',
    },
  },
  sights: {
    tunnel: {
      name: 'The Lærdal tunnel',
      icon: '🚙',
      fact: 'The Lærdal tunnel is 24.5 kilometres long, the longest road tunnel in the world. Twenty minutes of grey rock makes drivers sleepy, so three big caves break it up. They are lit in blue, with yellow at the bottom, like a sunrise.',
      more: `The tunnel opened in 2000, and is part of the main road between Oslo and Bergen. Before that, drivers had to use ferries, or mountain roads that snow could close for the winter.

Traffic psychologists helped to plan it, and tried out ideas in a driving simulator. As of 2026 the tunnel is closed at night while it is being modernised, which should take until about 2030.

The caves lie about six kilometres apart, so there is always a new one to look forward to. You can stop there, and even turn round if you have forgotten something.`,
      source: 'https://en.wikipedia.org/wiki/L%C3%A6rdal_Tunnel',
    },
    borgund: {
      name: 'Borgund stave church',
      icon: '🐉',
      fact: 'Built around 1180, and the best preserved of all Norway’s [stave churches](stavechurch). Dragons’ heads and crosses share the roof. It is black because it is painted with tar, cooked from pine wood, which keeps the rain out.',
      more: `Stone lasts by itself. Wood must be looked after. For more than 800 years somebody has had to climb up here with a bucket and a brush, before the sun and rain could get through the last coat.

Why dragons on a church? Perhaps to frighten off evil, perhaps because carvers liked making them. Viking ships had them too.

The congregation moved to a bigger church next door in 1868. This one was bought by a society for old buildings, and other stave churches have been repaired using Borgund as the answer book. A short drive away, in Kaupanger, stands one that has never stopped working: people have used it since the 1100s.`,
      source: 'https://fortidsminneforeningen.no/en/museum/borgund-stave-church/',
      at: [13, -1.1, 3.9], size: [3.6, 2.4],
    },
    urnes: {
      name: 'Urnes stave church',
      icon: '🪵',
      fact: 'The oldest of the [stave churches](stavechurch), from about 1130, and on [UNESCO’s World Heritage List](worldheritage). The carving on its wall is older still: a slim beast and long snakes, biting each other in one endless knot.',
      more: `The carved wall is second-hand. It comes from an earlier church on the same spot, from around 1070, and was too good to throw away. Walk round the church to find it: it is on the north side, away from the sun.

Nobody knows for certain what it means. The four-legged animal may be a lion, drawn by somebody who had never seen one, and the battle may be between good and evil. It was the last great fashion of Viking art, and historians call it the Urnes style wherever they find it, even on jewellery in other countries.

The church stands on a hill above the fjord, and visitors usually come by a small ferry.`,
      source: 'https://en.wikipedia.org/wiki/Urnes_Stave_Church',
      at: [5.5, -8.3, 2.7], size: [2.2, 1.9],
    },
    flam: {
      name: 'The Flåm railway',
      icon: '🚂',
      fact: 'From the fjord to the mountains, 20 kilometres long and 864 metres up. It is one of the steepest ordinary railways in the world. Of its 20 tunnels 18 were dug by hand, and each metre took about a month.',
      more: `On most of the line the track climbs one metre for every 18 metres forward. There are no cogs or cables, just ordinary wheels and very good brakes.

To gain height the railway twists through the mountain, and in one place it makes a loop inside the rock and comes out above itself. The work began in the 1920s, and trains started running around 1940. The people who dug it were called “rallar”, travelling railway workers who went from one job to the next.

It was built to carry goods and people between the fjord and the Bergen–Oslo line. Today most of the passengers come just for the ride.`,
      source: 'https://www.norwaysbest.com/en/flam/flam-railway-technical-information',
      at: [0.4, 12, 1.2], size: [2.2, 2],
    },
    naeroy: {
      name: 'The Nærøyfjord',
      icon: '⛰️',
      fact: 'A side arm of the [Sognefjord](sognefjord), about 17 kilometres long, below mountains of up to 1,700 metres. At the narrowest point there are only 250 metres from shore to shore, and the water is just 11 metres deep. Ships fit through. It does not always look like it.',
      more: `The narrows are at the hamlet of Bakka. Out in the main Sognefjord the water is 1,303 metres at the deepest, so 11 metres is close to paddling. In cold winters the fjord could freeze, and then the passenger boat had to stop and let people off at the edge of the ice.

Farms cling to the walls. One is called Stigen, “the ladder”, and lies high above the water, out where the Nærøyfjord begins. Hay, sheep, children and the occasional cow all had to go up and down the same steep way.

The fjord has been on [UNESCO’s World Heritage List](worldheritage) since 2005. At its inner end, in Gudvangen, lies a village of Vikings. They wear wool, forge iron and teach visitors to throw axes, and they do it because they enjoy it.`,
      source: 'https://no.wikipedia.org/wiki/N%C3%A6r%C3%B8yfjorden',
      at: [-5.6, 6.8, 1.6], size: [2.2, 2.2],
    },
    fridtjof: {
      name: 'Fridtjof the Bold',
      icon: '🗿',
      fact: 'A Viking hero who, with his platform, stands 22.5 metres tall at Vangsnes. He was a present in 1913 from the German emperor [Wilhelm II](kaiser), who loved the old saga. Fridtjof had a ship that understood what he said to it.',
      more: `In the saga, Fridtjof loves the princess Ingeborg, who lives across the fjord. Her brothers, the kings, disapprove, and send him to sea on an errand. Then they pay two witches to raise a storm.

Far out, Fridtjof sees the witches riding on the back of a whale. He speaks to his ship, Ellida, and she does as she is told: she rams them. In the end he gets both Ingeborg and a kingdom.

The saga was written down in Iceland around 1300. In 1825 a Swedish poet, Esaias Tegnér, turned it into a poem that was read all over Europe. The statue came to Vangsnes in pieces.`,
      source: 'https://www.fjordnorway.com/en/see-and-do/fridtjov-the-bold',
      at: [-10.6, -2.1, 3.6], size: [1.2, 1.2],
    },
    stegastein: {
      name: 'Stegastein',
      icon: '👀',
      fact: 'A road of pine that runs 30 metres straight out from the mountain, about 650 metres above the Aurlandsfjord. At the end it bends down and disappears. Only a sheet of glass stops you from doing the same.',
      more: `The architects Todd Saunders and Tommie Wilhelmsen wanted people to feel the height, not just look at it. It opened in 2006.

It stands by the old mountain road between Aurland and Lærdal, which is closed by snow for much of the year. People call it the Snow Road. Most cars now take the long tunnel straight through the same mountain. They save time, and see 24.5 kilometres of rock.`,
      source: 'https://en.wikipedia.org/wiki/Stegastein',
      at: [0.9, 6.6, 2.8], size: [2, 0.9],
    },
    hopperstad: {
      name: 'Hopperstad stave church',
      icon: '👯',
      fact: 'There are two of these. The one in Vik is from the 1100s, and was left empty in 1877. An architect, Peter Blix, saved it, using Borgund and Urnes as his guides. Its twin was built in the 1990s, in Moorhead, Minnesota.',
      more: `Blix took away what later centuries had added, and rebuilt what was missing: the roofs, the round end and the open gallery that runs around the church. It took from 1884 to 1891.

The American copy was finished in 1998. Many families in that part of the United States have ancestors who left farms like the ones around you. They could not take the church with them, so in the end they made their own.

In 1814 the men of Vik met in this church to vote, when Norway was about to write its own constitution.`,
      source: 'https://en.wikipedia.org/wiki/Hopperstad_Stave_Church',
      at: [-14.5, 1.75, 2.9], size: [1.4, 1.8],
    },
    kviknes: {
      name: 'Kviknes Hotel',
      icon: '🛏️',
      fact: 'In 1877 the Kvikne family took over a small inn in Balestrand. It had four beds. By 1913 it had about 200, and the new building was the largest wooden house in Norway. The same family still runs it.',
      more: `Nobody came here for the beds. They came for the view: painters first, then climbers, then emperors. Steamships brought them up the fjord in the light summer nights.

The style is called Swiss, with carved balconies and big verandas. It was the fashion for hotels all over the fjords. Most of the others have burnt down or been replaced.

Somewhere in the house is an ordinary chair with a story underneath. Have a look on the lawn.`,
      source: 'https://no.wikipedia.org/wiki/Kviknes_Hotel',
      at: [-12.2, -7.05, 1.9], size: [2.2, 1],
    },
  },
  topics: {
    huldra: {
      name: 'The huldra',
      when: 'A beauty with a cow’s tail',
      text: 'One of the hidden people who, in Scandinavian folk tales, live in forests and hills. She looks like a lovely young woman, but has a cow’s tail, and in some stories a back as hollow as an old tree. She may lure men into the mountain, or help those who are polite about the tail. If she marries in a church the tail falls off. By then, say the stories, it is wise to have been a good husband: she is still very strong.',
      source: 'https://en.wikipedia.org/wiki/Hulder',
    },
    kaiser: {
      name: 'Kaiser Wilhelm II',
      when: 'Emperor of Germany, 1859–1941',
      text: '“Kaiser” is German for emperor. Wilhelm was the last one, ruling from 1888 to 1918. He loved Norway, sailed here nearly every summer for 25 years, and other rich travellers followed him. He was in Sogn in July 1914, as Europe was sliding into the First World War. Germany lost, he fled to the Netherlands, and he never saw the fjords again.',
      source: 'https://en.wikipedia.org/wiki/Wilhelm_II',
    },
    norns: {
      name: 'The norns',
      when: 'They decide how it goes',
      text: 'In Norse mythology the norns are women who shape the fate of every human being, and of the gods too. The best known are three: Urd, Verdandi and Skuld, names often explained as what has been, what is happening and what is to come. There is no appeal against their decisions, though people have always complained.',
      source: 'https://en.wikipedia.org/wiki/Norns',
    },
    jostedalsbreen: {
      name: 'Jostedalsbreen',
      when: 'The largest glacier on Europe’s mainland',
      text: 'A sheet of ice spread over the mountains north of the Sognefjord, with arms hanging down into the valleys. A glacier is snow that never had time to melt: more falls on top, and the weight presses it into ice, which slowly begins to flow. Lumps still break off and thunder down the cliffs above Fjærland. Like most glaciers, it is shrinking as the climate gets warmer.',
      source: 'https://www.fjordnorway.com/en/inspiration/jostedalsbreen-glacier-the-largest-glacier-in-mainland-europe',
      coords: [61.711, 6.924],
      across: 280,
      area: true,
    },
  },
})
